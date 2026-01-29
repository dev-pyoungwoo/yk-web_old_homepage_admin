package com.yk.brand.common.repository;

import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.enums.UseStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface CommonCodeRepository extends JpaRepository<CommonCode, Long> {

    @EntityGraph(attributePaths = {"children","parent"})
    Optional<CommonCode> findFetchById(Long id);

    @EntityGraph(attributePaths = {"children"})
    List<CommonCode> findFetchAllBy();

    @EntityGraph(attributePaths = {"children"})
    List<CommonCode> findFetchByGroupCode(String groupCode);

    List<CommonCode> findByGroupCodeAndIdIn(String groupCode, List<Long> id);

    @EntityGraph(attributePaths = {"children", "parent"})
    Collection<CommonCode> findFetchByIdIn(Collection<Long> id);

    @Query("SELECT c FROM CommonCode c join fetch c.parent WHERE c.groupCode LIKE 'BUSINESS_CATEGORY_2' " +
            "AND NOT EXISTS (" +
            "    SELECT b FROM Board b " +
            "    WHERE b.type = 'BUSINESS_CATEGORY' " +
            "    AND b.businessCategory.id = c.id" +
            ")")
    List<CommonCode> findUnusedBusinessCategories();

    Page<CommonCode> findAllByIdInAndUseStatus(Set<Long> ids, Pageable pageable, UseStatus useStatus);

}
