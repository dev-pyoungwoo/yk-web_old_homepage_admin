package com.yk.brand.app.lawyer.repository;

import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Transactional
public interface LawyerRepositoryCustom {

  // 구성원 수동 순서 마지막 값 호출
  Long findByMaxOrderNumber();
}
