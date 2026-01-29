package com.yk.brand.app.board;

import com.yk.brand.app.board.repository.BoardHashTagRepository;
import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.app.center_information.CenterInformationService;
import com.yk.brand.app.hash_tag.HashTagService;
import com.yk.brand.app.lawyer.repository.LawyerRepository;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.entity.HashTag;
import com.yk.brand.entity.Lawyer;
import com.yk.brand.entity.mapping.BoardContent;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.api.board.dto.ApiBoardListResultDto;
import jakarta.persistence.EntityExistsException;
import lombok.Builder;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.Assert;
import org.springframework.util.StringUtils;

import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import static org.springframework.util.CollectionUtils.isEmpty;

@Service
@Transactional
@RequiredArgsConstructor
public class BoardService {

    private final LawyerRepository lawyerRepository;
    private final CommonCodeRepository commonCodeRepository;
    private final BoardRepository boardRepository;
    private final HashTagService hashTagService;
    private final CenterInformationService centerInformationService;
    private final LawyerCaseService lawyerCaseService;
    private final BoardHashTagRepository boardHashTagRepository;

    @Builder
    private record BoardSearchCondition(
            // 게시판 타입
            CommonGroupType type,
            // 게시판 상태
            UseStatus status,
            // 서브 타입(언론보도용)
            Long subTypeId,
            // 검색 키워드
            String keyword,
            // 업무분야 seq ( 1차 or 2차 )
            Long businessCategory,
            // 페이징 정보
            Pageable pageable
    ){}

    // 단건 조회
    public Board findById(Long id) {
        return boardRepository.findFetchById(id)
                .orElseThrow(EntityExistsException::new);
    }

    /**
     * 일반 게시판 페이징 조회
     */
    public <T> Map<String, Object> getBoardPagingData(String resultKeyName, CommonGroupType type, Pageable pageable, Function<Board, T> mapper, String keyword, Long businessCategory) {
        return getBoardPagingData(resultKeyName, type, null, pageable, mapper, keyword, businessCategory);
    }

    /**
     * 서브타입이 있는 게시판 페이징 조회 (예: 언론보도)
     */
    public <T> Map<String, Object> getBoardPagingData(String resultKeyName, CommonGroupType type, Long subTypeId, Pageable pageable, Function<Board, T> mapper, String keyword, Long businessCategory) {

        BoardSearchCondition condition = BoardSearchCondition.builder()
                .type(type)
                .status(UseStatus.ENABLED)
                .subTypeId(subTypeId)
                .keyword(keyword)
                .businessCategory(businessCategory)
                .pageable(pageable)
                .build();

        return createBoardPagingResult(resultKeyName, condition, mapper);
    }

    /**
     * 차액 가맹금 전용 페이징 조회
     */
    public Page<Board> getClassActionPagingData(String resultKeyName, CommonGroupType type, Pageable pageable, Function<Board, ApiBoardListResultDto> mapper, String keyword, Long businessCategory) {
        if (!StringUtils.hasText(keyword)) {
            return businessCategory != null && businessCategory > 0 ?
                    boardRepository.findApiClassActionContentAllByTypeAndStatusAndBusinessCategories(type, UseStatus.ENABLED, businessCategory, pageable)
                    : boardRepository.findApiClassActionContentAllByTypeAndStatus(type, UseStatus.ENABLED, pageable);
        }

        return businessCategory != null && businessCategory > 0 ?
                boardRepository.findApiClassActionContentAllByTypeAndStatusAndBusinessCategories(type, UseStatus.ENABLED, businessCategory, keyword, pageable)
                : boardRepository.findApiClassActionContentAllByTypeAndStatus(type, UseStatus.ENABLED, keyword, pageable);
    }

    /**
     * 검색 조회
     */
    public Page<Board> searchBoardsByTypeAndStatus(CommonGroupType type, UseStatus status, Pageable pageable, String keyword, Long businessCategory) {
        return searchBoardsByTypeAndStatus(type, status, pageable, keyword, null, businessCategory);
    }

    /**
     * 해시태그 + 키워드 + 변호사정보로 검색
     * @param type      : 게시판 타입
     * @param status    : 상태
     * @param pageable  : 페이징
     * @param keyword   : 검색 키워드
     * @param subTypeId : 언론보도 - 서브타입
     */
    public Page<Board> searchBoardsByTypeAndStatus(CommonGroupType type, UseStatus status, Pageable pageable, String keyword, Long subTypeId, Long businessCategory) {
        String normalizedKeyword = normalizeKeyword(keyword);

        CommonCode subType = (subTypeId != null)
                ? commonCodeRepository.findById(subTypeId).orElse(null)
                : null;

        if (!StringUtils.hasText(normalizedKeyword)) {
            return boardRepository.findSearchContentAll(
                    type, status, pageable, null, null, subType, Collections.emptyList(), null
            );
        }

        SearchContext searchContext = buildSearchContext(type, status, pageable, normalizedKeyword);
        return boardRepository.findSearchContentAll(type, status, pageable, keyword, searchContext.getHashTag(), subType, searchContext.getSearchBoardIdList(), businessCategory);
    }

    /**
     * 조회 결과 담기
     * @param resultKeyName : object key name
     * @param condition : FILTER 조건
     * @param mapper : return 객체
     * @return : 조회 결과
     */
    private <T> Map<String, Object> createBoardPagingResult(String resultKeyName, BoardSearchCondition condition, Function<Board, T> mapper) {

        Page<Board> boards = findBoardsByCondition(condition);
        List<Board> pinnedBoards = getPinnedBoards(condition.type(), condition.businessCategory());

        // 번호가 포함된 매핑
        long totalElements = boards.getTotalElements(); // 전체 게시글 수
        int currentPage = boards.getNumber(); // 현재 페이지 (0부터 시작)
        int pageSize = boards.getSize(); // 페이지 크기

        AtomicInteger counter = new AtomicInteger(0);

        Map<String, Object> result = new HashMap<>();

        // no mapping
        result.put(resultKeyName, boards.map(mapper).map(dto -> {
            if (dto instanceof ApiBoardListResultDto apiBoardDto) {
                // 역순 번호 계산: 전체개수 - (현재페이지 * 페이지크기 + 현재인덱스)
                long reverseNo = totalElements - ((long) currentPage * pageSize + counter.getAndIncrement());
                apiBoardDto.setNo(reverseNo);
            }
            return dto;
        }));
        result.put("pinned", pinnedBoards.stream().map(mapper).toList());

        return result;
    }

    /**
     * 조회
     * @param condition : FILTER 조건
     * @return 조회 결과
     */
    private Page<Board> findBoardsByCondition(BoardSearchCondition condition) {
        if (condition.keyword() != null) {
            return searchBoardsByTypeAndStatus(
                    condition.type(),
                    condition.status(),
                    condition.pageable(),
                    condition.keyword(),
                    condition.businessCategory()
            );
        }

        return findBoardsByTypeAndSubType(condition);
    }

    /**
     *
     * @param condition : FILTER 조건
     * @return 검색 결과
     */
    private Page<Board> findBoardsByTypeAndSubType(BoardSearchCondition condition) {
        if (condition.subTypeId() == null) {
            return findBoardsByTypeAndStatus(condition);
        }

        return condition.businessCategory() != null && condition.businessCategory() > 0
                ? boardRepository.findApiContentAllByTypeAndSubTypeIdAndStatusAndBusinessCategories(
                condition.type(),
                condition.subTypeId(),
                condition.status(),
                condition.businessCategory(),
                condition.pageable())
                : boardRepository.findApiContentAllByTypeAndSubTypeIdAndStatus(
                condition.type(),
                condition.subTypeId(),
                condition.status(),
                condition.pageable());
    }

    /**
     * SubTypeId 없는 경우 검색
     * @param condition : FILTER 조건
     * @return 검색 결과
     */
    private Page<Board> findBoardsByTypeAndStatus(BoardSearchCondition condition) {
        return condition.businessCategory() != null && condition.businessCategory() > 0
                ? boardRepository.findApiContentAllByTypeAndStatusAndBusinessCategories(
                condition.type(),
                condition.status(),
                condition.businessCategory(),
                condition.pageable())
                : boardRepository.findApiContentAllByTypeAndStatus(
                condition.type(),
                condition.status(),
                condition.pageable());
    }

    /**
     * 핀(상단 고정) 게시글 찾기 메서드
     * @param type : 게시판 타입
     * @param businessCategory : 센터 정보
     * @return 조회 결과
     */
    private List<Board> getPinnedBoards(CommonGroupType type, Long businessCategory) {
        return businessCategory != null && businessCategory > 0 ?
                boardRepository.findByTypeAndPinnedTrueAndStatusAndBusinessCategoriesOrderByIdDesc(type, UseStatus.ENABLED, businessCategory)
                : boardRepository.findByTypeAndPinnedTrueAndStatusOrderByIdDesc(type, UseStatus.ENABLED);
    }

    /**
     * 이전글 다음글
     * @param resultKeyName : object key name
     * @param id            : target id(seq)
     * @param type          : board type
     * @param returnDto     : return DTO type
     * @return              : 조회 결과
     */
    public <T> Map<String, Object> findOnePrevAndNextGet(String resultKeyName, Long id, CommonGroupType type, Function<Board, T> returnDto, Long businessCategory) {

        /* businessCategory seq 유무 */
        boolean isBusinessCategoryValid = businessCategory != null && businessCategory > 0;

        Map<String, Object> result = new HashMap<>();

        Board findBoard =
                (isBusinessCategoryValid
                        ? boardRepository.findFetchByIdAndTypeAndStatusAndBusinessCategories(id, type, UseStatus.ENABLED, businessCategory)
                        : boardRepository.findFetchByIdAndTypeAndStatus(id, type, UseStatus.ENABLED))
                        .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 게시글입니다."));

        /* 조회수 ++ */
        findBoard.increaseHit();

        // 이전글
        (isBusinessCategoryValid
                ? boardRepository.findFirstByIdLessThanAndTypeAndStatusAndBusinessCategoriesOrderByIdDesc(id, type, UseStatus.ENABLED, businessCategory, PageRequest.of(0, 1)).stream().findFirst()
                : boardRepository.findFirstByIdLessThanAndTypeAndStatusOrderByIdDesc(id, type, UseStatus.ENABLED)
        ).ifPresent(board -> result.put("prev", returnDto.apply(board)));

        // 다음글
        (isBusinessCategoryValid
                ? boardRepository.findFirstByIdGreaterThanAndTypeAndStatusAndBusinessCategoriesOrderByIdAsc(id, type, UseStatus.ENABLED, businessCategory, PageRequest.of(0, 1)).stream().findFirst()
                : boardRepository.findFirstByIdGreaterThanAndTypeAndStatusOrderByIdAsc(id, type, UseStatus.ENABLED)
        ).ifPresent(board -> result.put("next", returnDto.apply(board)));

        // result spec
        result.put(resultKeyName, returnDto.apply(findBoard));
        return result;
    }

    // 게시판 생성
    public Board create(Board board, List<Long> lawyerIds, List<Long> businessCategoryIds, List<String> hashTags) {
        Assert.notNull(board.getType(), "게시판 타입이 존재하지 않습니다.");
        CommonGroupType type = board.getType();

        if (board.getCenterSeq() != null) {
            centerInformationService.findBusinessCodeById(board.getCenterSeq());
        }

        if (type != CommonGroupType.BLOG && isEmpty(board.getContents())) {
            throw new IllegalArgumentException("내용이 존재하지 않습니다.");
        }

        if (!isEmpty(lawyerIds)) {
            List<Lawyer> lawyers = validationAndGetLawyer(lawyerIds);
            lawyers.forEach(board::addLawyer);
        }

        if (!isEmpty(businessCategoryIds)) {
            List<CommonCode> businessCategories = validationAndGetBusinessCategories(businessCategoryIds);
            businessCategories.forEach(board::addBusinessCategory);
        }

        if (!isEmpty(hashTags)) {
            board.setHashTags(hashTagService.getMergeHashTag(hashTags));
        }

        return boardRepository.save(board);
    }

    // 게시판 수정
    public Board update(Long id, Board boardDto, List<Long> lawyerIds, List<Long> businessCategoryIds, Set<BoardContent> contents, List<String> hashTags) {
        Board board = boardRepository.findById(id)
                .orElseThrow(EntityExistsException::new);

        // validation - 연관 변호사
        if (!isEmpty(lawyerIds)) {
            List<Lawyer> lawyers = validationAndGetLawyer(lawyerIds);
            board.setLawyers(lawyers); // 초기화 후 add
        }

        // validation - 연관업무분야
        if (!isEmpty(businessCategoryIds)) {
            List<CommonCode> businessCategories = validationAndGetBusinessCategories(businessCategoryIds);
            board.setBusinessCategories(businessCategories); // 초기화 후 add
        }

        board.setContents(isEmpty(contents) ? new HashSet<>() : contents);
        board.setHashTags(isEmpty(hashTags) ? new LinkedList<>() : hashTagService.getMergeHashTag(hashTags));

        // update
        board.update(boardDto);

        return board;
    }

    // 게시판 삭제
    public void delete(Long id) {
        boardRepository.findById(id)
                .orElseThrow(EntityExistsException::new);

        boardRepository.deleteById(id);
    }

    // 변호사 검증
    private List<Lawyer> validationAndGetLawyer(List<Long> lawyerIds) {
        List<Lawyer> findLawyers = new LinkedList<>(lawyerRepository.findByIdIn(lawyerIds));

        // Map
        Map<Long, Lawyer> lawyerMap = findLawyers.stream()
                .collect(Collectors.toMap(Lawyer::getId, Function.identity()));

        // 존재하지 않는 ID 검증
        Long nonExistentLawyerId = lawyerIds.stream()
                .filter(id -> !lawyerMap.containsKey(id))
                .findFirst()
                .orElse(null);

        Assert.isTrue(nonExistentLawyerId == null, "등록되지 않은 변호사가 존재합니다.");

        // 순서 보장하여 리스트 생성
        return lawyerIds.stream()
                .map(lawyerMap::get)
                .toList();
    }

    // 업무분야 검증
    private List<CommonCode> validationAndGetBusinessCategories(List<Long> businessCategoryIds) {
        // 1) 조회
        List<CommonCode> fetched = commonCodeRepository.findByGroupCodeAndIdIn(
                CommonGroupType.BUSINESS_CATEGORY_2.toString(), businessCategoryIds);

        // 2) ID -> 엔티티 매핑
        Map<Long, CommonCode> byId = fetched.stream()
                .collect(Collectors.toMap(CommonCode::getId, Function.identity()));

        // 3) 입력 순서대로 재정렬 + 유효성 검사
        List<CommonCode> businessCategories = new ArrayList<>(businessCategoryIds.size());
        for (Long id : businessCategoryIds) {
            CommonCode code = byId.get(id);
            Assert.notNull(code, "등록되지 않은 업무분야가 존재합니다. (id=" + id + ")");
            businessCategories.add(code);
        }

        return businessCategories;
    }

    /**
     * 업무분야 valid
     * @param id :: seq
     */
    public CommonCode isValidBusinessCategorySeq(Long id) {
        return commonCodeRepository.findById(id)
                .orElseThrow(EntityNotFoundException::new);
    }

    /**
     * 데이터 일괄 삭제(논리 삭제) & 노출 순서 정렬
     * @param boardIds Target PK 목록
     */
    public void deleteBoardList(List<Long> boardIds) {
        // 1. 삭제처리
        boardRepository.deleteByIdIn(boardIds);
    }

    private static List<Long> getOrEmptyList(List<Long> source) {
        return (source == null || source.isEmpty()) ? Collections.emptyList() : source;
    }

    private static String normalizeKeyword(String keyword) {
        return (keyword == null) ? null : keyword.trim();
    }

    /**
     * 검색 수행에 필요한 값
     */
    private static final class SearchContext {
        private final HashTag hashTag;
        private final List<Long> searchBoardIdList;

        private SearchContext(HashTag hashTag, List<Long> searchBoardIdList) {
            this.hashTag = hashTag;
            this.searchBoardIdList = searchBoardIdList;
        }

        public HashTag getHashTag() {
            return hashTag;
        }

        public List<Long> getSearchBoardIdList() {
            return searchBoardIdList;
        }
    }

    /**
     * 해시태그 + 변호사명 게시글 검색 결과를 하나의 컨텍스트로 생성
     */
    private SearchContext buildSearchContext(
            CommonGroupType type,
            UseStatus status,
            Pageable pageable,
            String normalizedKeyword
    ) {
        // TODO 추후 필요하면 쓰세요(버려도 됨)
        // 1. 키워드 검색 : 해시태그
//        HashTag hashTag = hashTagService.getHashTag(normalizedKeyword);

        // 1. 키워드로 해시태그가 사용된 board id list 추출
        List<Long> searchBoardIdByHashTag = boardHashTagRepository.findBoardIdByHashTagKeyword(normalizedKeyword);

        // 2. 키워드 검색 : 변호사 이름 -> board id 추출
        List<Long> searchBoardIdDistinctList = getOrEmptyList(
                lawyerCaseService.findBoardIdsByLawyerName(normalizedKeyword)
        );

        List<Long> mergedList = Stream.concat(searchBoardIdByHashTag.stream(), searchBoardIdDistinctList.stream())
                .distinct()
                .collect(Collectors.toList());

        return new SearchContext(null, mergedList);
    }

}
