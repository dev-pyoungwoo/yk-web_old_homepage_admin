package com.yk.brand.web.controller.api.board.dto;

import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.entity.mapping.BoardBusinessCategory;
import lombok.*;

@Builder
@Getter
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiBoardBusinessCategoryDto {
    private Long id;
    private String name;
    private Long parentId;
    private String parentName;
    private int orderNumber;

    public static ApiBoardBusinessCategoryDto entityToDto(BoardBusinessCategory mapping) {
        CommonCode businessCategory = mapping.getBusinessCategory();

        if( businessCategory == null ) return ApiBoardBusinessCategoryDto.builder().build();

        return ApiBoardBusinessCategoryDto.builder()
                .id(businessCategory.getId())
                .name(businessCategory.getName())
                .parentId(businessCategory.getParent().getId())
                .parentName(businessCategory.getParent().getName())
                .orderNumber(businessCategory.getOrderNumber())
                .build();
    }
}
