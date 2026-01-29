package com.yk.brand.app.website_information.repository;

import com.yk.brand.entity.WebsiteInformation;
import com.yk.brand.enums.UseStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Transactional
public interface WebsiteInformationRepository extends JpaRepository<WebsiteInformation, Long> {

    @EntityGraph(attributePaths = {"representativeLawyerId", "adResponsibleLawyerId"})
    Optional<WebsiteInformation> findFetchById(Long id);

    void deleteByIdIn(List<Long> infoIds);

    @EntityGraph(attributePaths = {"representativeLawyerId", "adResponsibleLawyerId"})
    List<WebsiteInformation> findFetchAllByStatusOrderByIdDesc(UseStatus status);

}

