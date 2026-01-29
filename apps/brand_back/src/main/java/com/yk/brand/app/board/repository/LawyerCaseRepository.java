package com.yk.brand.app.board.repository;

import com.yk.brand.entity.mapping.LawyerCase;
import com.yk.brand.enums.UseStatus;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

@Transactional
public interface LawyerCaseRepository extends JpaRepository<LawyerCase, Long> {

    /**
     * 변호사 이름으로 mapping Board 정보 조회
     * @param keyword :: 변호사 이름
     */
    @Query("""
      select distinct lc
        from LawyerCase lc
        join fetch lc.lawyer l
        join fetch lc.board  b
       where l.name like concat('%', :keyword, '%')
         and l.useStatus = :status
    """)
    List<LawyerCase> findBoardIdsByLawyerName(@Param("keyword") String keyword,
                                        @Param("status") UseStatus status);

}
