package com.yk.brand.app.menu.repository;

import com.yk.brand.app.menu.dto.MenuMappingResponseDTO;
import com.yk.brand.entity.mapping.MenuMapping;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface MenuMappingRepository extends JpaRepository<MenuMapping, Long> {

    @EntityGraph(attributePaths = {"menu", "children"})
    List<MenuMapping> findAll();

    @EntityGraph(attributePaths = {"menu", "children"})
    List<MenuMapping> findAllById(Long id);

    Optional<MenuMapping> findByGroupName(String groupName);

    void deleteByParentAndMenuIsNotNull(MenuMapping parent);

}
