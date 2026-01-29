package com.yk.brand.app.counseling.pagecounseling.repository;

import com.querydsl.core.BooleanBuilder;
import com.querydsl.core.types.Projections;
import com.querydsl.jpa.impl.JPAQuery;
import com.querydsl.jpa.impl.JPAQueryFactory;
import com.yk.brand.entity.Counseling;
import com.yk.brand.entity.QCounseling;
import com.yk.brand.enums.CounselingPageType;
import com.yk.brand.web.controller.admin.board.dto.BoardListResultDto;
import com.yk.brand.web.controller.admin.counseling.dto.CounselingResponseDTO;
import com.yk.brand.web.controller.admin.counseling.dto.search.CounselingCondition;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.support.PageableExecutionUtils;

import java.util.List;

@Transactional
@RequiredArgsConstructor
public class PageCounselingRepositoryImpl implements PageCounselingRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    @Override
    public Page<CounselingResponseDTO> findAllByTypeAsDto(Pageable pageable, CounselingCondition condition) {
        QCounseling counseling = QCounseling.counseling;

        // 컨텐츠 조회 쿼리
        List<CounselingResponseDTO> contents = queryFactory
                .select(Projections.constructor(CounselingResponseDTO.class, counseling))
                .from(counseling)
                .where(counseling.counselingPageType.eq(condition.getType()))
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .orderBy(counseling.id.desc())
                .fetch();
//                .selectFrom(counseling)
//
//                .where(counseling.counselingPageType.eq(condition.getType()))
//                .offset(pageable.getOffset())
//                .limit(pageable.getPageSize())
//                .orderBy(counseling.id.desc())
//                .fetch();

        // 카운트 쿼리
        JPAQuery<Long> countQuery = queryFactory
                .select(counseling.count())
                .from(counseling)
                .where(counseling.counselingPageType.eq(condition.getType()));



        return PageableExecutionUtils.getPage(contents, pageable, countQuery::fetchOne);
    }

//    /**
//     * DTO 로 직접 조회하는 메서드 추가
//     */
//    @Override
//    public Page<BoardListResultDto> findAllByTypeAsDto(CommonGroupType type, Pageable pageable, BoardBusinessCondition condition) {
//        QBoard board = QBoard.board;
//        QBoardContent content = QBoardContent.boardContent;
//        QCommonCode businessCategory = QCommonCode.commonCode;
//        QCommonCode subType = new QCommonCode("subType");
//        QCommonCode parent = new QCommonCode("parent");
//
//        // 검색조건 생성
//        BooleanBuilder whereCondition = new BooleanBuilder();
//
//        // 1. 게시글 타입 조건 추가
//        whereCondition.and(eqType(type));
//
//        // 2. 상태 조건 추가
//        whereCondition.and(inStatus(condition.getStates()));
//
//        // 3. 키워드 검색 조건 추가
//        whereCondition.and(searchKeyword(condition.getSelectColumn(), condition.getKeyword(), content));
//
//        // 4. 날짜 검색 조건 추가
//        whereCondition.and(betweenDate(condition.getStartAt(), condition.getEndAt()));
//
//        // 5. 카테고리 검색 조건 추가
//        whereCondition.and(eqCategoryDepth1(condition.getCategoryDepth1()));
//        whereCondition.and(eqCategoryDepth2(condition.getCategoryDepth2()));
//
//        List<BoardListResultDto> contents = queryFactory
//                .select(Projections.constructor(BoardListResultDto.class,
//                        board.id,
//                        board.title,
//                        board.status,
//                        board.createdAt,
//                        board.hit,
//                        parent.name,
//                        businessCategory.name,
//                        board.subTitle,
//                        subType.name))
//                .from(board)
//                .leftJoin(board.contents, content)
//                .leftJoin(board.businessCategory, businessCategory)
//                .leftJoin(businessCategory.parent, parent)
//                .leftJoin(board.subType, subType)
//                .where(whereCondition)
//                .offset(pageable.getOffset())
//                .limit(pageable.getPageSize())
//                .groupBy(board.id)
//                .orderBy(board.id.desc())
//                .fetch();
//
//        JPAQuery<Long> countQuery = queryFactory
//                .select(board.countDistinct())
//                .from(board)
//                .leftJoin(board.contents, content)
//                .leftJoin(board.businessCategory, businessCategory)
//                .leftJoin(businessCategory.parent, parent)
//                .where(whereCondition);
//
//        return PageableExecutionUtils.getPage(contents, pageable, countQuery::fetchOne);
//    }

}
