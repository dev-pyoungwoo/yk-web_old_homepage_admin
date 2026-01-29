package com.yk.brand.app.center_information.repository;

import com.yk.brand.entity.CenterInformation;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Transactional
public interface CenterInformationRepository extends JpaRepository<CenterInformation, Long>, CenterInformationRepositoryCustom {

    @Modifying
    @Query("update CenterInformation c set c.deleted = true where c.id in :ids")
    void deleteByIdIn(@Param("ids") List<Long> ids);

    @EntityGraph(attributePaths = {"snsList"})
    List<CenterInformation> findFetchAllBy();

    @EntityGraph(attributePaths = {"snsList"})
    Optional<CenterInformation> findFetchById(@Param("id") Long id);

}
