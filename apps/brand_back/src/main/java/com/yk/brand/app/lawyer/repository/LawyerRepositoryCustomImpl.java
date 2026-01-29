package com.yk.brand.app.lawyer.repository;

import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

import static com.yk.brand.entity.QLawyer.lawyer;

@Transactional
@RequiredArgsConstructor
public class LawyerRepositoryCustomImpl implements LawyerRepositoryCustom {
  private final JPAQueryFactory queryFactory;// Querydsl을 위한 Query Factory

  @Override
  public Long findByMaxOrderNumber() {
    Long maxOrderNumber = queryFactory
            .select(lawyer.orderNumber.max())
            .from(lawyer)
            .fetchOne();
    return maxOrderNumber != null ? maxOrderNumber : 0L; // max 값이 null이면 기본값 리턴
  }
}
