package com.yk.brand.common.service.file;

import com.yk.brand.common.entity.FileGroup;

import java.util.List;

public interface FileService {
    FileGroup upload(FileSaveDTO fileDto);
    FileGroup upload(List<FileSaveDTO> fileDtoList);

    /* 동일 그룹 내 파일 추가 업로드 */
    FileGroup upload(FileSaveDTO fileDto, Long fileGroupId);
    FileGroup upload(List<FileSaveDTO> fileDtoList, Long fileGroupId);

    //폴더 구분 (lawyer, poup 등등 구분 지을 폴더명)
    FileGroup upload(FileSaveDTO fileDto, String folderType);
    FileGroup upload(List<FileSaveDTO> fileDtoList, String folderType);

    void download(Long fileGroupId);
    List<FileResponseDTO> selectFileList(Long fileGroupId);

    void deleteByIdIn(Long groupId, List<Long> imgIds);
}