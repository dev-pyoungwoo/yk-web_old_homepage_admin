package com.yk.brand.common.service.file.repository;

import com.yk.brand.common.entity.FileGroup;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Transactional( readOnly = true )
public interface FileGroupRepository extends JpaRepository<FileGroup, Long> {

    @EntityGraph(attributePaths = {"files"})
    public Optional<FileGroup> findFetchById(Long id);
}
