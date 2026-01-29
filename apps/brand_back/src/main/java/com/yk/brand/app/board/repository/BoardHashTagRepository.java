package com.yk.brand.app.board.repository;

import com.yk.brand.entity.mapping.BoardHashTag;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

@Transactional
public interface BoardHashTagRepository extends JpaRepository<BoardHashTag, Long> {

    @Query("""
        SELECT distinct bh.board.id
            FROM BoardHashTag bh
            join bh.hashTag h
            WHERE h.keyword = :keyword  
    """)
    List<Long> findBoardIdByHashTagKeyword(@Param("keyword") String keyword);
}
