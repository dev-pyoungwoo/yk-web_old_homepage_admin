package com.yk.brand.app.counselor.repository;

import com.yk.brand.app.api.naver_works.core.NaverWorksType;
import com.yk.brand.entity.Counselor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface CounselorRepository extends JpaRepository<Counselor, Long> {

  @Query("select c.email from Counselor c where c.type = :type")
  List<String> findEmails(NaverWorksType type);
}
