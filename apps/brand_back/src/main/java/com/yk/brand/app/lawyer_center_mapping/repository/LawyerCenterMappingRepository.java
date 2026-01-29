package com.yk.brand.app.lawyer_center_mapping.repository;

import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Lawyer;
import com.yk.brand.entity.mapping.LawyerCenterMapping;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LawyerCenterMappingRepository extends JpaRepository<LawyerCenterMapping, Long>, LawyerCenterMappingRepositoryCustom {

    void deleteAllByLawyer(Lawyer lawyer);

    // LawyerCenterMapping 테이블 기준으로 데이터 조회
    List<LawyerCenterMapping> findByCenterInformationId(Long centerInformationId, Sort sort);

    List<LawyerCenterMapping> findByCenterInformation_IdOrderByOrderNumberAsc(Long centerInformationId);

    List<LawyerCenterMapping> findAllByLawyer(Lawyer lawyer);

    Optional<LawyerCenterMapping> findByCenterInformationIdAndLawyerId(Long centerInformation, Long lawyerId);
}
