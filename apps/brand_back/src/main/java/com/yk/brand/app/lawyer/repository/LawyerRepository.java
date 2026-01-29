package com.yk.brand.app.lawyer.repository;

import com.yk.brand.entity.Lawyer;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Transactional(readOnly = true)
public interface LawyerRepository extends JpaRepository<Lawyer, Long>, LawyerRepositoryCustom {
    Collection<Lawyer> findByIdIn(Collection<Long> ids);

    Lawyer findByName(String name);

    @EntityGraph(attributePaths = {
            "commonCodeMembershipClassificationParentId",
            "commonCodeMembershipClassificationChildId" ,
            "branchInformation",
            "commonCodeJobTitle",
            "lawyerCenterMapping"
    })
    List<Lawyer> findFetchAllBy();

    @EntityGraph(attributePaths = {"lawyerCenterMapping"})
    Optional<Lawyer> findFetchById(Long id);

    @Query("SELECT l FROM Lawyer l ORDER BY " +
            "CASE l.commonCodeMembershipClassificationParentId.id " +
            "    WHEN 1 THEN 1 " +  // 변호사
            "    WHEN 17 THEN 2 " + // 전문위원
            "    WHEN 643 THEN 3 " + // 자문위원
            "    ELSE 4 END, " + // 기타
            "CASE WHEN l.commonCodeMembershipClassificationParentId.id = 1 THEN " +
            "         CASE l.commonCodeMembershipClassificationChildId.id " +
            "              WHEN 4 THEN 1 " +  // 대표 변호사
            "              WHEN 5 THEN 2 " +  // 고문 변호사
            "              WHEN 38 THEN 3 " + // 파트너 변호사
            "              WHEN 774 THEN 4 " + // 변호사
            "              ELSE 5 END " +
            "     ELSE NULL END, " +
            "CASE WHEN l.commonCodeMembershipClassificationParentId.id = 1 THEN " +
            "         COALESCE(l.judicialTrainingClass, 1000) END, " +
            "CASE WHEN l.commonCodeMembershipClassificationParentId.id = 1 THEN " +
            "         l.dateOfBirth END, " +
            "l.name ASC")
    List<Lawyer> findAllSorted();


}
