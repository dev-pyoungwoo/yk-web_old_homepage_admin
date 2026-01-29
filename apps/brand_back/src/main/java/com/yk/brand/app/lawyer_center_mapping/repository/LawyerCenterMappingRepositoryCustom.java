package com.yk.brand.app.lawyer_center_mapping.repository;

import org.springframework.transaction.annotation.Transactional;

@Transactional
public interface LawyerCenterMappingRepositoryCustom {

  // 구성원 수동 순서 마지막 값 호출
  Long findByMaxOrderNumber(Long id);

}
