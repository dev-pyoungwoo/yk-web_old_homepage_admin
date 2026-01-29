package com.yk.brand.app.branch_information.repository;

import com.yk.brand.entity.BranchInformation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Transactional
public interface BranchInformationRepository extends JpaRepository<BranchInformation, Long>, BranchInformationRepositoryCustom {

    @Modifying
    @Query("UPDATE BranchInformation m SET m.deleted = true WHERE m.id IN :ids")
    void deleteAllByIdIn(@Param("ids") List<Long> ids);

    Page<BranchInformation> findAllByOrderByOrderNumber(Pageable pageable);

    List<BranchInformation> findAllByOrderByOrderNumber();

    @Query("SELECT e FROM BranchInformation e WHERE e.orderNumber >= :orderNumber ORDER BY e.orderNumber ASC")
    List<BranchInformation> findGreaterThanOrderNumber(@Param("orderNumber") int orderNumber);
}
