package com.yk.brand.app.popup.repository;

import com.querydsl.core.BooleanBuilder;
import com.querydsl.core.types.Projections;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.impl.JPAQueryFactory;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.web.controller.admin.center.popup.dto.PopupResponseDTO;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Objects;

import static com.yk.brand.entity.QCenterInformation.centerInformation;
import static com.yk.brand.entity.QPopup.popup;

@Transactional
@RequiredArgsConstructor
public class PopupRepositoryImpl implements PopupRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    @Override
    public List<PopupResponseDTO> findBySearchOption(String title) {
        BooleanBuilder builder = new BooleanBuilder();

        // 검색 조건 체크
        if (StringUtils.hasText(title)) {
            builder.and(popup.title.like("%" + title + "%"));
        }

        // 쿼리 실행
        return queryFactory
                .select(Projections.constructor(
                        PopupResponseDTO.class,
                        popup.id,
                        popup.title,
                        centerInformation.centerName, // CenterName만 가져오기
                        popup.startAt,
                        popup.endAt
                ))
                .from(popup)
                .leftJoin(popup.center, centerInformation)
                .where(builder)
                .fetch();
    }

    @Override
    public int findMaxOrderNumber(CenterInformation center) {
        Integer maxOrderNumber = queryFactory
                .select(popup.orderNumber.max())
                .from(popup)
                .where(popup.center.eq(center))
                .fetchOne();

        return Objects.requireNonNullElse(maxOrderNumber, 1);
    }

    /**
     * 센터 정보가 없는경우 ( 전체 ) max orderNumber 구하는 함수
     */
    @Override
    public int findMaxOrderNumber() {
        Integer maxOrderNumber = queryFactory
                .select(popup.orderNumber.max())
                .from(popup)
                .where(popup.center.isNull())
                .fetchOne();

        return Objects.requireNonNullElse(maxOrderNumber, 1);
    }

    /**
     * 팝업 순서 정렬: 현재 순서를 앞으로 이동하는 경우,
     * 이동 범위 내 다른 항목들의 순서를 +1씩 증가시킴
     * @param currentOrder : 현재 순서
     * @param targetOrder : 변경하고자 하는 순서
     */
    @Override
    public void moveOrdersUp(int currentOrder, int targetOrder, CenterInformation center) {
        // 현재 순번이 0(default)인 경우 타겟 이후 모든 순번 +1
        BooleanExpression condition = (currentOrder > 0)
                ? popup.orderNumber.between(targetOrder, currentOrder)
                : popup.orderNumber.goe(targetOrder);

        // center filter
        condition = center != null ? condition.and(popup.center.eq(center)) : condition;

        queryFactory
                .update(popup)
                .set(popup.orderNumber, popup.orderNumber.add(1))
                .where(condition)
                .execute();
    }

    public void moveOrdersUp(int targetOrder, CenterInformation center) {
        moveOrdersUp(0, targetOrder, center); // currentOrder 기본값으로 0 사용
    }

    /**
     * 팝업 순서 정렬: 현재 순서를 뒤로 이동하는 경우,
     * 이동 범위 내 다른 항목들의 순서를 -1씩 감소시킴
     * @param currentOrder : 현재 순서
     * @param targetOrder : 변경하고자 하는 순서
     */
    @Override
    public void moveOrdersDown(int currentOrder, int targetOrder, CenterInformation center) {
        // targetOrder 값이 0(default)인 경우 타겟 이후 모든 순번 -1
        BooleanExpression condition = (targetOrder > 0)
                ? popup.orderNumber.between(targetOrder, currentOrder)
                : popup.orderNumber.gt(currentOrder);
        
        // 센터 필터 추가
        condition = center != null ? condition.and(popup.center.eq(center)) : condition;
        
        queryFactory
                .update(popup)
                .set(popup.orderNumber, popup.orderNumber.subtract(1))
                .where(condition)
                .execute();
    }

    public void moveOrdersDown(int currentOrder, CenterInformation center) {
        moveOrdersDown(currentOrder, 0, center); // targetOrder 기본값으로 0 사용
    }

}
