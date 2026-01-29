package com.yk.brand.app.board.repository;

import com.yk.brand.entity.NaverPlace;
import com.yk.brand.web.controller.admin.naver_place.dto.search.NaverPlaceCondition;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Transactional
public interface NaverPlaceRepositoty extends JpaRepository<NaverPlace, Long> {

    @EntityGraph(attributePaths = {"branch"})
    List<NaverPlace> findFetchAllBy(Pageable pageable);

    List<NaverPlace> findByBranchId(Long branchId, Pageable pageable);

    @Query("""
           SELECT np
           FROM NaverPlace np
           JOIN FETCH np.branch b
            WHERE (:#{#condition.startAt} IS NULL OR np.authoredAt >= CAST(:#{#condition.startAt} AS timestamp))
             AND (:#{#condition.endAt} IS NULL OR np.authoredAt <= CAST(:#{#condition.endAt} AS timestamp))
             AND (:#{#condition.branchId} IS NULL OR b.id = :#{#condition.branchId})
           """)
    Page<NaverPlace> findByCondition(@Param("condition") NaverPlaceCondition condition, Pageable pageable);

}
