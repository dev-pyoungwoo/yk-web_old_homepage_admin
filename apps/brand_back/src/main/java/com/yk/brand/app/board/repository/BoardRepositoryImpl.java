package com.yk.brand.app.board.repository;

import com.querydsl.core.BooleanBuilder;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.core.types.Projections;
import com.querydsl.core.types.dsl.*;
import com.querydsl.core.types.dsl.StringTemplate;
import com.querydsl.jpa.JPQLQuery;
import com.querydsl.jpa.impl.JPAQuery;
import com.querydsl.jpa.impl.JPAQueryFactory;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.common.entity.QCommonCode;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.entity.HashTag;
import com.yk.brand.entity.QBoard;
import com.yk.brand.entity.mapping.QBoardContent;
import com.yk.brand.entity.mapping.QBoardHashTag;
import com.yk.brand.enums.BoardProcessStep;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.web.controller.admin.board.dto.BoardListResultDto;
import com.yk.brand.web.controller.admin.board.dto.search.BoardBusinessCondition;
import com.yk.brand.web.utils.QueryDslUtils;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Transactional
@RequiredArgsConstructor
public class BoardRepositoryImpl implements BoardRepositoryCustom{

    private final JPAQueryFactory queryFactory;
    private final CommonCodeRepository commonCodeRepository;

    /**
     * DTO 로 직접 조회하는 메서드 추가
     */
    @Override
    public Page<BoardListResultDto> findAllByTypeAsDto(CommonGroupType type, Pageable pageable, BoardBusinessCondition condition) {
        QBoard board = QBoard.board;
        QBoardContent content = QBoardContent.boardContent;
        QCommonCode businessCategory = QCommonCode.commonCode;
        QCommonCode subType = new QCommonCode("subType");
        QCommonCode parent = new QCommonCode("parent");

        // 검색조건 생성
        BooleanBuilder whereCondition = new BooleanBuilder();

        // 1. 게시글 타입 조건 추가
        whereCondition.and(eqType(type));

        // 2. 상태 조건 추가
        whereCondition.and(inStatus(condition.getStates()));

        // 3. 키워드 검색 조건 추가
        whereCondition.and(searchKeyword(condition.getSelectColumn(), condition.getKeyword(), content));

        // 4. 날짜 검색 조건 추가
        whereCondition.and(betweenDate(condition.getStartAt(), condition.getEndAt()));

        // 5. 카테고리 검색 조건 추가
        whereCondition.and(eqCategoryDepth1(condition.getCategoryDepth1()));
        whereCondition.and(eqCategoryDepth2(condition.getCategoryDepth2()));

        // 4. 서브 타입 체크(언론보도 전용)
        if (StringUtils.hasText(condition.getSubType())
                && !"null".equalsIgnoreCase(condition.getSubType())) {
            List<Long> ids = Arrays.stream(condition.getSubType().split(","))
                    .map(String::trim)             // 공백 제거
                    .map(Long::parseLong)          // Long 변환
                    .collect(Collectors.toList());

            List<CommonCode> code = commonCodeRepository.findAllById(ids);
            whereCondition.and(inSubTypes(code));
        }

        /* jpa 정렬 */
        PathBuilder<Board> pathBuilder = new PathBuilder<>(Board.class, "board");
        List<OrderSpecifier<?>> orderSpecifiers = QueryDslUtils.getOrderSpecifiers(pageable.getSort(), pathBuilder);

        List<BoardListResultDto> contents = queryFactory
                .select(Projections.constructor(BoardListResultDto.class,
                        board.id,
                        board.title,
                        board.status,
                        board.createdAt,
                        board.hit,
                        parent.name,
                        businessCategory.name,
                        board.subTitle,
                        subType.name,
                        board.publishedAt,
                        businessCategory.id))
                .from(board)
                .leftJoin(board.contents, content)
                .leftJoin(board.businessCategory, businessCategory)
                .leftJoin(businessCategory.parent, parent)
                .leftJoin(board.subType, subType)
                .where(whereCondition)
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .groupBy(board.id)
                .orderBy(orderSpecifiers.toArray(new OrderSpecifier[0]))
                .fetch();

        JPAQuery<Long> countQuery = queryFactory
                .select(board.countDistinct())
                .from(board)
                .leftJoin(board.contents, content)
                .leftJoin(board.businessCategory, businessCategory)
                .leftJoin(businessCategory.parent, parent)
                .where(whereCondition);

        return PageableExecutionUtils.getPage(contents, pageable, countQuery::fetchOne);
    }

    /**
     * 게시판 검색용
     * @param type     : 게시판 타입
     * @param status   : 노출여부
     * @param pageable : 페이징
     * @param keyword  : 검색 키워드
     * @param hashTag  : 해시태그 정보
     */
    @Override
    public Page<Board> findSearchContentAll(CommonGroupType type, UseStatus status, Pageable pageable, String keyword, HashTag hashTag, CommonCode subType, List<Long> boardIds, Long businessId) {
        QBoard board = QBoard.board;
        QBoardContent content = QBoardContent.boardContent;
        QCommonCode businessCategory = QCommonCode.commonCode;
        QBoardHashTag boardHashTag = QBoardHashTag.boardHashTag;
        QCommonCode parent = new QCommonCode("parent");

        BooleanBuilder whereCondition = new BooleanBuilder();

        // 1. 게시글 타입 조건 추가
        whereCondition.and(eqType(type));

        // 2. 상태 조건 추가
        whereCondition.and(inStatus(status));

        // 3. 키워드 + 해시태그 + 변호사 기준으로 찾은 게시글 SEQ LIST 검색 조건 추가
        whereCondition.and(searchKeyword(keyword, content, hashTag, boardHashTag, boardIds));

        // 4. 서브 타입 체크(언론보도 전용)
        if (subType != null) whereCondition.and(inSubTypes(List.of(subType)));

        /* jpa 정렬 */
        PathBuilder<Board> pathBuilder = new PathBuilder<>(Board.class, "board");
        List<OrderSpecifier<?>> orderSpecifiers = QueryDslUtils.getOrderSpecifiers(pageable.getSort(), pathBuilder);

        // 5. 업무분야(센터) 검색 조건 추가
        whereCondition.and(eqBusinessCategoryOrParentId(businessId));

        JPQLQuery<Board> countQuery = queryFactory
                .selectFrom(board)
                .leftJoin(board.contents, content)
                .leftJoin(board.businessCategory, businessCategory)
                .leftJoin(businessCategory.parent, parent)
                .where(whereCondition)
                .groupBy(board.id);

        List<Board> contents = queryFactory
                .selectFrom(board)
                .distinct()
                .leftJoin(board.contents, content)
                .leftJoin(board.businessCategory, businessCategory)
                .leftJoin(businessCategory.parent, parent)
                .where(whereCondition)
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .orderBy(orderSpecifiers.toArray(new OrderSpecifier[0]))
                .fetch();

        return PageableExecutionUtils.getPage(contents, pageable, countQuery::fetchCount);
    }

    /* 차액가맹금 전용 */
    @Override
    public Page<Board> findSearchContentAll(CommonGroupType type, UseStatus status, Pageable pageable, String keyword, HashTag hashTag, List<Long> boardIds, Long businessId) {
        QBoard board = QBoard.board;
        QBoardContent content = QBoardContent.boardContent;
        QCommonCode businessCategory = QCommonCode.commonCode;
        QBoardHashTag boardHashTag = QBoardHashTag.boardHashTag;
        QCommonCode parent = new QCommonCode("parent");

        BooleanBuilder whereCondition = new BooleanBuilder();

        // 1. 게시글 타입 조건 추가
        whereCondition.and(eqType(type));

        // 2. 상태 조건 추가
        whereCondition.and(inStatus(status));

        // 3. 키워드 + 해시태그 + 변호사 기준으로 찾은 게시글 SEQ LIST 검색 조건 추가
        whereCondition.and(searchKeyword(keyword, content, hashTag, boardHashTag, boardIds));

        // 4. 업무분야(센터) 검색 조건 추가
        whereCondition.and(eqBusinessCategoryOrParentId(businessId));

        JPQLQuery<Board> countQuery = queryFactory
                .selectFrom(board)
                .leftJoin(board.contents, content)
                .leftJoin(board.businessCategory, businessCategory)
                .leftJoin(businessCategory.parent, parent)
                .where(whereCondition)
                .groupBy(board.id);

        // 프로세스 스텝이 IN_PROGRESS인 경우 먼저 정렬하고, 그 다음에 ID 내림차순으로 정렬
        OrderSpecifier<Integer> processStepOrder = new CaseBuilder()
                .when(board.processStep.eq(BoardProcessStep.IN_PROGRESS)).then(0)
                .otherwise(1).asc();

        List<Board> contents = queryFactory
                .selectFrom(board)
                .distinct()
                .leftJoin(board.contents, content)
                .leftJoin(board.businessCategory, businessCategory).fetchJoin()
                .leftJoin(businessCategory.parent, parent).fetchJoin()
                .where(whereCondition)
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .orderBy(processStepOrder, board.id.desc())  // 수정된 부분
                .fetch();

        return PageableExecutionUtils.getPage(contents, pageable, countQuery::fetchCount);

    }

    /**
     * 쿼리 생성 함수 : 업무분야 seq 유무
     * @param id    :: 업무분야 seq (공통코드)
     * @return      :: SQL 쿼리 RETURN
     */
    private BooleanExpression eqBusinessCategoryOrParentId(Long id) {
        return id != null && id > 0 ?
                QBoard.board.businessCategory.id.eq(id).or(QCommonCode.commonCode.parent.id.eq(id))
                : null;
    }

    /**
     * 쿼리 생성 함수 : type 유무
     * @param type  :: type 정보
     * @return      :: SQL 쿼리 RETURN
     */
    private BooleanExpression eqType(CommonGroupType type) {
        return type != null ? QBoard.board.type.eq(type) : null;
    }

    /**
     * 쿼리 생성 함수 : subType 유무
     * @param subTypes :: 게시판 유형 - (기사, 인터뷰 ...)
     * @return         :: 검색 조건 추가
     */
    private BooleanExpression inSubTypes(List<CommonCode> subTypes) {
        return (subTypes != null && !subTypes.isEmpty())
                ? QBoard.board.subType.in(subTypes)
                : null;
    }

    /**
     * 변호사 / 해시태그 정보로 조회한 mapping board ids
     * @param boardIds :: board seq 정보
     */
    private BooleanExpression inBoardIds(List<Long> boardIds) {
        return (boardIds != null && !boardIds.isEmpty())
                ? QBoard.board.id.in(boardIds)
                : null;
    }

    /**
     * 상태 목록 조건 생성
     * @param states :: 상태 목록
     * @return       :: SQL 쿼리 RETURN
     */
    private BooleanExpression inStatus(List<String> states) {
        if (states == null || states.isEmpty()) {
            return null;
        }

        List<UseStatus> useStatuses = states.stream()
                .map(UseStatus::valueOf)
                .collect(Collectors.toList());

        return QBoard.board.status.in(useStatuses);
    }

    /**
     * 상태 목록 조건 생성 : 단건
     * @param status :: 상태
     * @return       :: SQL 쿼리 RETURN
     */
    private BooleanExpression inStatus(UseStatus status) {
        if (status == null) {
            return null;
        }
        return QBoard.board.status.eq(status);
    }

    /**
     * 키워드 검색 조건 생성
     * @param selectColumn :: 검색 컬럼
     * @param keyword      :: 검색어
     * @param content      :: 콘텐츠 객체
     * @return             :: SQL 쿼리 RETURN
     */
    private BooleanBuilder searchKeyword(String selectColumn, String keyword, QBoardContent content) {
        if (!hasTextAll(keyword, selectColumn)) return null;

        BooleanBuilder builder = new BooleanBuilder();
        String[] columns = selectColumn.split("\\|");
        String join = String.join("%", keyword.split(" "));

        for (String column : columns) {
            switch (column.trim()) {
                case "title":
                    builder.or(containsTitle(join));
                    break;
                case "content":
                    builder.or(containsContent(join, content));
                    break;
                case "description":
                    builder.or(containsDescription(join));
                    break;
                case "subTitle":
                    builder.or(containsSubTitle(join));
            }
        }

        return builder.hasValue() ? builder : null;
    }

    /**
     * 키워드 검색 조건 생성
     * @param keyword      :: 검색어
     * @param content      :: 콘텐츠 객체
     * @param hashTag      :: 해시태그 정보
     * @param boardHashTag :: 해시태그 객체
     * @param boardIds     :: 변호사 기준으로 매핑된 board seq 리스트
     * @return             :: SQL 쿼리 RETURN
     */
    private BooleanBuilder searchKeyword(String keyword, QBoardContent content, HashTag hashTag, QBoardHashTag boardHashTag, List<Long> boardIds) {
        BooleanBuilder builder = new BooleanBuilder();

        // 키워드가 있을때만 키워드 조회
        if (hasTextAll(keyword)) {
            String join = String.join("%", keyword.split(" "));
            builder.or(containsKeywordAll(join, content));
        }

        // 3. board id 체크
        builder.or(inBoardIds(boardIds));

        return builder.hasValue() ? builder : null;
    }

    /**
     * 통합 키워드 검색 (title, content, description, board_content.value)
     */
    private BooleanExpression containsKeywordAll(String keyword, QBoardContent content) {
        if (keyword == null || keyword.isBlank()) {
            return null;
        }

        // CONCAT(IFNULL(title, ''), ' ', IFNULL(content, ''), ' ', IFNULL(description, ''), ' ', IFNULL(board_content.value, ''))
        StringTemplate concatFields = Expressions.stringTemplate(
                "concat(ifnull({0},''), ' ', ifnull({1},''), ' ', ifnull({2},''), ' ', ifnull({3},''))",
                QBoard.board.title,
                QBoard.board.content,
                QBoard.board.description,
                content.value
        );

        // LIKE '%keyword%'
        return Expressions.booleanTemplate(
                "({0} like {1})",
                concatFields,
                Expressions.constant("%" + keyword + "%")
        );
    }

    private BooleanExpression containsTitle(String keyword) {
        return QBoard.board.title.likeIgnoreCase("%" + keyword + "%");
    }

    private BooleanExpression containsDescription(String keyword) {
        return QBoard.board.description.likeIgnoreCase("%" + keyword + "%");
    }

    private BooleanExpression containsSubTitle(String keyword) {
        return QBoard.board.subTitle.likeIgnoreCase("%" + keyword + "%");
    }

    // BOARD_CONTENT || BOARD.content
    private BooleanExpression containsContent(String keyword, QBoardContent content) {
        if (keyword == null || keyword.isBlank()) return null;

        BooleanExpression a = QBoard.board.content.like("%" + keyword + "%");

        /*
        * boardContent table value column이 CLOB 타입
        * prefix 검색만 허용하여 B-Tree 인덱스
        *  */
        BooleanExpression b = content.value.like(keyword + "%");

        return a.or(b);
    }

    /**
     * text null 체크
     * @param values : 확인할 값
     */
    public static boolean hasTextAll(String... values) {
        for (String value : values) {
            if (!StringUtils.hasText(value)) {
                return false;
            }
        }
        return true;
    }

    /**
     * 날짜 범위 검색 조건 생성
     * @param startAt :: 시작일
     * @param endAt   :: 종료일
     * @return        :: SQL 쿼리 RETURN
     */
    private BooleanExpression betweenDate(LocalDate startAt, LocalDate endAt) {
        if (startAt == null && endAt == null) {
            return null;
        }

        if (startAt != null && endAt == null) {
            LocalDateTime startDateTime = startAt.atStartOfDay();
            return QBoard.board.createdAt.goe(startDateTime);
        }

        if (startAt == null && endAt != null) {
            LocalDateTime endDateTime = endAt.atTime(LocalTime.MAX);
            return QBoard.board.createdAt.loe(endDateTime);
        }

        LocalDateTime startDateTime = startAt.atStartOfDay();
        LocalDateTime endDateTime = endAt.atTime(LocalTime.MAX);
        return QBoard.board.createdAt.between(startDateTime, endDateTime);
    }

    /**
     * 1차 카테고리 검색 조건 생성
     * @param categoryDepth1 :: 1차 카테고리 ID
     * @return               :: SQL 쿼리 RETURN
     */
    private BooleanExpression eqCategoryDepth1(String categoryDepth1) {
        if (!StringUtils.hasText(categoryDepth1)) {
            return null;
        }

        QCommonCode parent = new QCommonCode("parent");
        return parent.id.eq(Long.parseLong(categoryDepth1));
    }

    /**
     * 2차 카테고리 검색 조건 생성
     * @param categoryDepth2 :: 2차 카테고리 ID
     * @return               :: SQL 쿼리 RETURN
     */
    private BooleanExpression eqCategoryDepth2(String categoryDepth2) {
        if (!StringUtils.hasText(categoryDepth2)) {
            return null;
        }

        return QBoard.board.businessCategory.id.eq(Long.parseLong(categoryDepth2));
    }


}
