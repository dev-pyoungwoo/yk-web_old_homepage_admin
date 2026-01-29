package com.yk.brand.app.lawyer_center_mapping.repository;

import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

import static com.yk.brand.entity.mapping.QLawyerCenterMapping.lawyerCenterMapping;

@Transactional
@RequiredArgsConstructor
public class LawyerCenterMappingRepositoryCustomImpl implements LawyerCenterMappingRepositoryCustom {
  private final JPAQueryFactory queryFactory;// Querydsl을 위한 Query Factory

  @Override
  public Long findByMaxOrderNumber(Long centerInformationId) {
    Long maxOrderNumber = queryFactory
            .select(lawyerCenterMapping.orderNumber.max())
            .from(lawyerCenterMapping)
            .where(lawyerCenterMapping.centerInformation.id.eq(centerInformationId))
            .fetchOne();

    return maxOrderNumber != null ? maxOrderNumber : 0L;
  }
}
