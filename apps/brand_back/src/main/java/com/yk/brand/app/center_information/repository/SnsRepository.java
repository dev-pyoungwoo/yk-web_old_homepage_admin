package com.yk.brand.app.center_information.repository;

import com.yk.brand.entity.Sns;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

@Transactional
public interface SnsRepository extends JpaRepository<Sns, Long> {
}
