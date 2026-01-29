package com.yk.brand.web.controller.api.board.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.common.entity.CommonCode;
import lombok.*;

@Builder
@Getter
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiCommonCodeSimpleDto {

    private Long id;
    private String name;
    private String groupCode;
    private String subTitle;
    private Long parentId;

    @JsonIgnore
    public static ApiCommonCodeSimpleDto entityToDto(CommonCode commonCode) {
        return ApiCommonCodeSimpleDto.builder()
                .id(commonCode.getId())
                .groupCode(commonCode.getGroupCode())
                .name(commonCode.getName())
                .subTitle(convertParentText(commonCode))
                .parentId(commonCode.getParent().getId())
                .build();
    }

    private static String convertParentText(CommonCode commonCode) {
        if(commonCode.getParent() == null) {
            return commonCode.getName();
        }
        return commonCode.getParent().getName() + " / "+ commonCode.getName();
    }
}
