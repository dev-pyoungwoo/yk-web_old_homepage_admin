package com.yk.brand.app.branch_information.repository;

import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

import static com.yk.brand.entity.QBranchInformation.branchInformation;

@Transactional
@RequiredArgsConstructor
public class BranchInformationRepositoryImpl implements BranchInformationRepositoryCustom {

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
                .update(branchInformation)
                .set(branchInformation.orderNumber, branchInformation.orderNumber.add(1))
                .where(branchInformation.orderNumber.between(targetOrder, currentOrder))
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
                .update(branchInformation)
                .set(branchInformation.orderNumber, branchInformation.orderNumber.subtract(1))
                .where(branchInformation.orderNumber.between(currentOrder, targetOrder))
                .execute();
    }

    /**
     * 팝업 삭제로 인한 순서 재정렬
     * @param orderNumber   :: 작업 기준 (해당 순번 보다 높은 순서 재정렬)
     */
    @Override
    public void resetOrderValues(int orderNumber) {
        queryFactory
                .update(branchInformation)
                .set(branchInformation.orderNumber, branchInformation.orderNumber.subtract(1))
                .where(branchInformation.orderNumber.gt(orderNumber))
                .execute();
    }

    @Override
    public int findMaxOrderNumber() {
        Integer maxOrderNumber = queryFactory
                .select(branchInformation.orderNumber.max())
                .from(branchInformation)
                .fetchOne();

        return maxOrderNumber != null ? maxOrderNumber : 0;
    }
}
