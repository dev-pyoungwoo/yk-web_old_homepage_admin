package com.yk.brand.web.utils;


import com.querydsl.core.types.Order;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.core.types.dsl.PathBuilder;
import org.springframework.data.domain.Sort;

import java.util.ArrayList;
import java.util.List;

public class QueryDslUtils {
    /**
     * Spring의 Sort 객체를 기반으로 QueryDSL OrderSpecifier 리스트 생성
     */
    public static List<OrderSpecifier<?>> getOrderSpecifiers(Sort sort, PathBuilder<?> entityPath) {
        List<OrderSpecifier<?>> orderSpecifiers = new ArrayList<>();

        for (Sort.Order order : sort) {
            String property = order.getProperty();
            Order direction = order.isAscending() ? Order.ASC : Order.DESC;

            // getComparable() 사용하여 올바른 타입으로 반환
            OrderSpecifier<?> orderSpecifier = new OrderSpecifier<>(direction, entityPath.getComparable(property, Comparable.class));
            orderSpecifiers.add(orderSpecifier);
        }

        return orderSpecifiers;
    }

}
