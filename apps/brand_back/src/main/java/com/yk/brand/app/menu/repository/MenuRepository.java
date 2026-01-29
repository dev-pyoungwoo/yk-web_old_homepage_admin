package com.yk.brand.app.menu.repository;

import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Menu;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Transactional
public interface MenuRepository extends JpaRepository<Menu, Long> {

    void deleteByIdIn(List<Long> ids);

    @Query("""
              SELECT m FROM Menu m
              LEFT JOIN m.userMenus um WITH um.center = :center
              WHERE um.menu IS NULL
                AND m.status = 'ENABLED'
                AND m.isAdmin = false
            """)
    List<Menu> findUnusedMenusByCenter(@Param("center") CenterInformation center);
}
