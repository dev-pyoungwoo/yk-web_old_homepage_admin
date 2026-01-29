package com.yk.brand.app.banner.repository;

import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.impl.JPAQueryFactory;
import com.yk.brand.entity.CenterInformation;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

import java.util.Objects;

import static com.yk.brand.entity.QBanner.banner;

@Transactional
@RequiredArgsConstructor
public class BannerRepositoryImpl implements BannerCustomRepository {

    private final JPAQueryFactory queryFactory;

    /**
     * 센터의 마지막 순번 가져오기
     * @param center        센터 유형
     * @return              해당 센터의 마지막 순번
     */
    @Override
    public int findMaxOrderNumber(CenterInformation center) {
        Integer maxOrder = queryFactory
                .select(banner.orderNumber.max())
                .from(banner)
                .where(banner.center.eq(center))
                .fetchOne();

        return Objects.requireNonNullElse(maxOrder, 1);
    }

    /**
     * 센터 정보가 없는경우 ( 전체 ) max orderNumber 구하는 함수
     */
    @Override
    public int findMaxOrderNumber() {
        Integer maxOrderNumber = queryFactory
                .select(banner.orderNumber.max())
                .from(banner)
                .where(banner.center.isNull())
                .fetchOne();

        return Objects.requireNonNullElse(maxOrderNumber, 1);
    }

    /**
     * 특정 센터에 currentOrder ~ targetOrder 사이 순번의 데이터들의 순서를 +1
     * @param currentOrder  현재 순번
     * @param targetOrder   변경하고자하는 타겟 순번
     * @param center    센터 유형
     */
    @Override
    public void moveOrdersUp(int currentOrder, int targetOrder, CenterInformation center) {
        // 현재 순번이 0(default)인 경우 타겟 이후 모든 순번 +1
        BooleanExpression condition = (currentOrder > 0)
                ? banner.orderNumber.between(targetOrder, currentOrder)
                : banner.orderNumber.goe(targetOrder);

        // center filter
        condition = center != null ? condition.and(banner.center.eq(center)) : condition;

        queryFactory
                .update(banner)
                .set(banner.orderNumber, banner.orderNumber.add(1))
                .where(condition)
                .execute();
    }

    public void moveOrdersUp(int targetOrder, CenterInformation center) {
        moveOrdersUp(0, targetOrder, center); // currentOrder 기본값으로 0 사용
    }

    /**
     * 특정 센터에 currentOrder ~ targetOrder 사이 순번의 데이터들의 순서를 -1
     * @param currentOrder  현재 순번
     * @param targetOrder   변경하고자하는 타겟 순번
     * @param center        센터 유형
     */
    @Override
    public void moveOrdersDown(int currentOrder, int targetOrder, CenterInformation center) {
        // targetOrder 값이 0(default)인 경우 타겟 이후 모든 순번 -1
        BooleanExpression condition = (targetOrder > 0)
                ? banner.orderNumber.between(targetOrder, currentOrder)
                : banner.orderNumber.gt(currentOrder);

        // 센터 필터 추가
        condition = center != null ? condition.and(banner.center.eq(center)) : condition;

        queryFactory
                .update(banner)
                .set(banner.orderNumber, banner.orderNumber.subtract(1))
                .where(condition)
                .execute();
    }

    public void moveOrdersDown(int currentOrder, CenterInformation center) {
        moveOrdersDown(currentOrder, 0, center); // targetOrder 기본값으로 0 사용
    }

}
