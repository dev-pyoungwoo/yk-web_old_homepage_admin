package com.yk.brand.web.controller.api.board.export;

import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.common.entity.FileStore;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Builder
@Getter
@Setter
public class ApiFileDto {
    private String name;
    private String path;
    private String originalFileName;
    private String description;
    private int orderNumber;
    private boolean isMobile;

    public static List<ApiFileDto> dto(FileGroup fileGroup) {
        if(fileGroup == null) {return null;}
        return fileGroup.getFiles().stream().map(ApiFileDto::dto).toList();
    }

    public static ApiFileDto dto(FileStore fileStore) {
        if(fileStore == null) {return null;}
        return ApiFileDto.builder()
                .name(fileStore.getName())
                .path(fileStore.getPath())
                .originalFileName(fileStore.getOriginalFileName())
                .description(fileStore.getDescription())
                .orderNumber(fileStore.getOrderNumber())
                .isMobile(fileStore.isMobile())
                .build();
    }
}
