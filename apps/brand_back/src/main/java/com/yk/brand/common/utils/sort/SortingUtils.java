package com.yk.brand.common.utils.sort;

import lombok.experimental.UtilityClass;

import java.util.List;

@UtilityClass
public class SortingUtils {

    /**
     * 순서 변경(더티체킹) : 순서를 앞으로 이동.
     * @param itemsList     순서 변환이 필요한 데이터 목록 (변경 전 ~ 변경 후 순번 사이 데이터 : EX) 4->1 변경 시 1~4번 순서의 데이터)
     * @param updateOrder   업데이트 순서
     * @param id            업데이트 PK 정보
     * @param <T>           제네릭 객체 (어떤 객체든 입력 허용)
     */
    public <T extends Orderable> void rankUp(List<T> itemsList, int updateOrder, Long id) {
        // 오름차순 정렬
        itemsList.sort((o1, o2) -> o1.getOrderNumber() - o2.getOrderNumber());

        // 정렬 시작 순서
        int order = updateOrder;

        for (T item : itemsList) {
            if (item.getId().equals(id)) {
                // 타겟 정보인 경우 해당 순서 update
                item.setOrderNumber(updateOrder);
            } else {
                if (order == updateOrder) { // 충돌방지
                    order++;
                }
                // 나머지 순서 뒤로 밀기
                item.setOrderNumber(order++);
            }
        }
    }

    /**
     * 순서 변경(더티체킹) : 순서를 뒤로 이동.
     * @param itemsList     순서 변환이 필요한 데이터 목록 (변경 전 ~ 변경 후 순번 사이 데이터 : EX) 4->1 변경 시 1~4번 순서의 데이터)
     * @param updateOrder   업데이트 순서
     * @param id            업데이트 PK 정보
     * @param <T>           제네릭 객체 (어떤 객체든 입력 허용)
     */
    public <T extends Orderable> void rankDown(List<T> itemsList, int updateOrder, Long id) {
        // 내림차순 정렬
        itemsList.sort((o1, o2) -> o2.getOrderNumber() - o1.getOrderNumber());

        // 정렬 시작 순서
        int order = updateOrder;

        for (T item : itemsList) {
            if (item.getId().equals(id)) {
                // 타겟 정보인 경우 해당 순서 update
                item.setOrderNumber(updateOrder);
            } else {
                if (order == updateOrder) { // 충돌방지
                    order--;
                }
                // 나머지 순서 앞으로 밀기
                item.setOrderNumber(order--);
            }
        }
    }
}
