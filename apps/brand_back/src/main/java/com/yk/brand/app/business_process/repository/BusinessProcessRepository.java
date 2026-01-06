package com.yk.brand.app.business_process.repository;

import com.yk.brand.entity.BusinessProcess;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Transactional(readOnly = true)
public interface BusinessProcessRepository extends JpaRepository<BusinessProcess, Long> {

    List<BusinessProcess> findByBusinessIdOrderById(Long businessId);

    List<BusinessProcess> findAllByBusinessId(Long businessCategoryId);
}
