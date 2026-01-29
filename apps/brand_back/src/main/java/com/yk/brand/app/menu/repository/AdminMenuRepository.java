package com.yk.brand.app.menu.repository;

import com.yk.brand.entity.mapping.AdminMenu;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AdminMenuRepository extends JpaRepository<AdminMenu, Long> {
    Optional<AdminMenu> findByAccountIdAndId(Long accountId, Long id);
}
