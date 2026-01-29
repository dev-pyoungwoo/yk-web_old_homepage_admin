package com.yk.brand.export_data.dto;

import com.yk.brand.common.entity.FileStore;

public record FileSimpleDto(
        String name,
        String path,
        String originalFileName,
        String description,
        int orderNumber,
        boolean isMobile
) {

    public  static FileSimpleDto toDto(FileStore file) {
        return new FileSimpleDto(
                file.getName(),
                file.getPath(),
                file.getOriginalFileName(),
                file.getDescription(),
                file.getOrderNumber(),
                file.isMobile()
        );
    }
}
