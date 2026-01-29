package com.yk.brand.app.menu.repository;

import com.yk.brand.entity.mapping.UserMenu;
import com.yk.brand.enums.UseStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Transactional(readOnly = true)
public interface UserMenuRepository extends JpaRepository<UserMenu, Long> {

    @EntityGraph(attributePaths = {"children", "parent", "menu"})
    List<UserMenu> findFetchAllByCenterId(Long centerId);

    @EntityGraph(attributePaths = {"children", "parent", "menu"})
    List<UserMenu> findFetchAllByCenterIdAndParentIsNull(Long centerId);

    @EntityGraph(attributePaths = {"menu"})
    List<UserMenu> findFetchAllByCenterIdAndStatus(Long centerId, UseStatus status);

    @EntityGraph(attributePaths = {"menu"})
    List<UserMenu> findFetchAllBy();

    List<UserMenu> findAllByCenterIdAndParentIdAndOrderNumberGreaterThanEqual
            (Long centerId, Long parentId, int orderNumber);

    List<UserMenu> findAllByCenterIdAndParentIsNullAndOrderNumberGreaterThanEqual
            (Long centerId, int orderNumber);

    int findMaxOrderNumByCenterIdAndParentIsNull(Long centerId);

    int findMaxOrderNumByCenterIdAndParentId(Long centerId, Long parentId);

    void deleteByIdIn(List<Long> ids);
}
