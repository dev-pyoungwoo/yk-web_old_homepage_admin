package com.yk.brand.common.service.file.repository;

import com.yk.brand.common.entity.FileStore;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;


public interface FileStoreRepository extends JpaRepository<FileStore, Long> {

    @Modifying
    @Query("DELETE FROM FileStore f WHERE f.fileGroup.id = :fileGroupId AND f.id NOT IN :seqList")
    void deleteByFileGroupIdAndSeqNotIn(@Param("fileGroupId") Long fileGroupId, @Param("seqList") List<Long> seqList);

}
