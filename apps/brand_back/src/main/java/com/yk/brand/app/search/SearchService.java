package com.yk.brand.app.search;

import com.yk.brand.app.board.LawyerCaseService;
import com.yk.brand.app.board.repository.BoardHashTagRepository;
import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.app.hash_tag.HashTagService;
import com.yk.brand.app.search.enums.SearchCategory;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.entity.HashTag;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.web.controller.api.search.dto.ApiIntegretedSearchResponseDTO;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@Transactional
@RequiredArgsConstructor
public class SearchService {

    @PersistenceContext
    private EntityManager entityManager;

    private final LawyerCaseService lawyerCaseService;
    private final AsyncTxBoardSearchService asyncTxBoardSearchService;
    private final BoardHashTagRepository boardHashTagRepository;

    /**
     * 필요한 카테고리만 선택적으로 검색하여 반환
     * @param keyword 검색어
     * @param categories 검색할 카테고리 목록 ( null 이면 모든 카테고리 검색 )
     * @return 통합 검색 결과
     */
    @Transactional(readOnly = true, propagation = Propagation.SUPPORTS)
    public ApiIntegretedSearchResponseDTO integratedSearch(String keyword, Set<SearchCategory> categories, Pageable pageable, Long businessCategory) {
        // 카테고리 = null -> 빈 세트로 초기화
        if (categories == null) {
            categories = new HashSet<>();
        }

        // ALL 포함되어 있거나 빈 세트면 모든 카테고리 검색
        boolean searchAll = categories.isEmpty() || categories.contains(SearchCategory.ALL);
        boolean isDefault = categories.contains(SearchCategory.DEFAULT);

        HashTag hashTag = null;
        List<Long> boardIds = new ArrayList<>();
        ApiIntegretedSearchResponseDTO result = new ApiIntegretedSearchResponseDTO();

        // 키워드가 존재할 경우 hashTag, 해당 키워드 구성원 게시글 함께 조회
        if (keyword != null) {
//            hashTag = hashTagService.getHashTag(keyword);
            List<Long> searchBoardIdByHashTag = boardHashTagRepository.findBoardIdByHashTagKeyword(keyword);
            List<Long> searchBoardIdDistinctList = lawyerCaseService.findBoardIdsByLawyerName(keyword);
            boardIds = Stream.concat(searchBoardIdByHashTag.stream(), searchBoardIdDistinctList.stream())
                    .distinct()
                    .collect(Collectors.toList());
        }

        // 비동기 작업들 생성
        Set<CompletableFuture<?>> futures = new HashSet<>();
        try {
            // 비동기적으로 필요한 카테고리만 검색

            // 업무분야
            if (searchAll || isDefault || categories.contains(SearchCategory.BUSINESS_CATEGORY)) {
                Pageable businessCasePageable = PageRequest.of(
                        0,  // 페이지는 0부터 시작
                        20, // 20 건
                        Sort.by(Sort.Direction.DESC, "id")  // id 기준 내림차순 정렬 고정
                );
                futures.add(asyncTxBoardSearchService.searchBusinessCategoryAsync(CommonGroupType.BUSINESS_CATEGORY, keyword, businessCasePageable, hashTag, boardIds, businessCategory)
                        .thenAccept(result::setBusinessCategories));

            }

            // 업무사례
            if (searchAll || isDefault || categories.contains(SearchCategory.BUSINESS_CASE)) {
                Pageable businessCasePageable = PageRequest.of(
                        0,  // 페이지는 0부터 시작
                        isDefault ? 1 : 4,  // 조건에 따라 사이즈 결정
                        Sort.by(Sort.Direction.DESC, "id")  // id 기준 내림차순 정렬 고정
                );
                futures.add(asyncTxBoardSearchService.searchBoardByTypeAsync(CommonGroupType.BUSINESS_CASE, keyword, businessCasePageable, hashTag, boardIds, businessCategory)
                        .thenAccept(result::setBusinessCase));
            }

            // 의뢰인후기
            if (searchAll || isDefault || categories.contains(SearchCategory.CLIENT_REVIEW)) {
                Pageable clientReviewPageable = PageRequest.of(
                        0,  // 페이지는 0부터 시작
                        isDefault ? 1 : 6,  // 조건에 따라 사이즈 결정
                        Sort.by(Sort.Direction.DESC, "id")  // id 기준 내림차순 정렬 고정
                );
                futures.add(asyncTxBoardSearchService.searchBoardByTypeAsync(CommonGroupType.CLIENT_REVIEW, keyword, clientReviewPageable, hashTag, boardIds, businessCategory)
                        .thenAccept(result::setReviews));
            }

            // Q&A 라운지
            if (searchAll || isDefault || categories.contains(SearchCategory.QA)) {
                Pageable qaPageable = PageRequest.of(
                        0,  // 페이지는 0부터 시작
                        6,  // 사이즈
                        Sort.by(Sort.Direction.DESC, "id")  // id 기준 내림차순 정렬 고정
                );
                futures.add(asyncTxBoardSearchService.searchBoardByTypeAsync(CommonGroupType.QA, keyword, qaPageable, hashTag, boardIds, businessCategory)
                        .thenAccept(result::setQa));
            }

            // 언론보도
            if (searchAll || categories.contains(SearchCategory.MEDIA_NEWS)) {
                Pageable mediaNewsPageable = PageRequest.of(
                        0,  // 페이지는 0부터 시작
                        4,  // 사이즈
                        Sort.by(Sort.Direction.DESC, "publishedAt")  // publishedAt 기준 내림차순 정렬 고정
                );
                futures.add(asyncTxBoardSearchService.searchBoardByTypeAsync(CommonGroupType.MEDIA_NEWS, keyword, mediaNewsPageable, hashTag, boardIds, businessCategory)
                        .thenAccept(result::setMediaNews));
            }

            // 차액가맹금
            if (searchAll || categories.contains(SearchCategory.CLASS_ACTION)) {
                Pageable classActionPageable = PageRequest.of(
                        0,  // 페이지는 0부터 시작
                        4,  // 사이즈
                        Sort.by(Sort.Direction.DESC, "id")  // id 기준 내림차순 정렬 고정
                );
                futures.add(asyncTxBoardSearchService.searchBoardByTypeAsync(CommonGroupType.CLASS_ACTION, keyword, classActionPageable, hashTag, boardIds, businessCategory)
                        .thenAccept(result::setClassAction));
            }

            // 공지사항
            if (searchAll || categories.contains(SearchCategory.NOTICE)) {
                Pageable noticePageable = PageRequest.of(
                        0,  // 페이지는 0부터 시작
                        3,  // 사이즈
                        Sort.by(Sort.Direction.DESC, "id")  // id 기준 내림차순 정렬 고정
                );
                futures.add(asyncTxBoardSearchService.searchBoardByTypeAsync(CommonGroupType.NOTICE, keyword, noticePageable, hashTag, boardIds, businessCategory)
                        .thenAccept(result::setNotice));
            }

        } catch (Exception e) {
            throw new RuntimeException("통합 검색 중 오류 발생", e);
        }

        // 모든 작업 대기
        CompletableFuture
                .allOf(futures.toArray(new CompletableFuture[0]))
                .join();

        // 결과 반환
        return result;
    }

}