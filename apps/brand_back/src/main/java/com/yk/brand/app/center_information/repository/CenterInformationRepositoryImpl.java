package com.yk.brand.app.center_information.repository;

import com.querydsl.jpa.impl.JPAQueryFactory;
import com.yk.brand.enums.UseStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

import static com.yk.brand.entity.QCenterInformation.centerInformation;

@Transactional
@RequiredArgsConstructor
public class CenterInformationRepositoryImpl implements CenterInformationRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    /**
     * 팝업 순서 정렬: 현재 순서를 앞으로 이동하는 경우,
     * 이동 범위 내 다른 항목들의 순서를 +1씩 증가시킴
     *
     * @param currentOrder : 현재 순서
     * @param targetOrder : 변경하고자 하는 순서
     */
    @Override
    public void moveOrdersUp(int currentOrder, int targetOrder) {
        queryFactory
                .update(centerInformation)
                .set(centerInformation.orderNumber, centerInformation.orderNumber.add(1))
                .where(centerInformation.orderNumber.between(targetOrder, currentOrder))
                .execute();
    }

    /**
     * 팝업 순서 정렬: 현재 순서를 뒤로 이동하는 경우,
     * 이동 범위 내 다른 항목들의 순서를 -1씩 감소시킴
     *
     * @param currentOrder : 현재 순서
     * @param targetOrder : 변경하고자 하는 순서
     */
    @Override
    public void moveOrdersDown(int currentOrder, int targetOrder) {
        queryFactory
                .update(centerInformation)
                .set(centerInformation.orderNumber, centerInformation.orderNumber.subtract(1))
                .where(centerInformation.orderNumber.between(currentOrder, targetOrder))
                .execute();
    }

    /**
     * 팝업 삭제로 인한 순서 재정렬
     *
     * @param orderNumber
     */
    @Override
    public void resetOrderValues(int orderNumber) {
        queryFactory
                .update(centerInformation)
                .set(centerInformation.orderNumber, centerInformation.orderNumber.subtract(1))
                .where(centerInformation.orderNumber.gt(orderNumber))
                .execute();
    }

    @Override
    public int findMaxOrderNumber() {
        Integer maxOrderNumber = queryFactory
                .select(centerInformation.orderNumber.max())
                .from(centerInformation)
                .where(centerInformation.status.eq(UseStatus.ENABLED))
                .fetchOne();

        return maxOrderNumber != null ? maxOrderNumber : 0;
    }
}
