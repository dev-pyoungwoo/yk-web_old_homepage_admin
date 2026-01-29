package com.yk.brand.common.repository;

import com.yk.brand.entity.mapping.BoardHashTag;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;

@Transactional(readOnly = true)
public interface HashTagMappingRepository extends JpaRepository<BoardHashTag, Long> {

    @EntityGraph(attributePaths = {"hashTag"})
    Collection<BoardHashTag> findTagsByBoardId(Long id);
}
