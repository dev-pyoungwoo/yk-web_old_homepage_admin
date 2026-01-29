package com.yk.brand.web.controller.api.common.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.common.entity.CommonCode;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.util.List;

@Builder
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiCommonCodeResponseDTO {

    @Schema(description = "id", example = "1")
    private Object id;

    @Schema(description = "그룹 코드 ex) CENTER, BRAND", example = "BRAND")
    private String groupCode;  //그룹 코드

    @Schema(description = "코드", example = "dae")
    private String code;    //코드

    @Schema(description = "코드명 ex) 대표변호사, 고문변호사, 파트변호사", example = "대표변호사")
    private String name;    //코드명

    @Schema(description = "설명", example = "대표변호사 멋지셔요")
    private String content; //내용

    @Schema(description = "순서", example = "1")
    private int orderNumber;   //순서

    @Schema(description = "부모 ID", example = "1")
    private Long parentId;

    @Schema(description = "하위 Depth", example = "[{id: 1, name: ''}]")
    private List<ApiCommonCodeResponseDTO> children;

    @Schema(description = "업무분야 keyword", example = "키워드1/키워드2")
    private String reference;

    @JsonIgnore
    public static ApiCommonCodeResponseDTO toDTO(CommonCode commonCode) {
        Long parentId = null;
        if (commonCode.getParent() != null) {
            parentId = commonCode.getParent().getId();
        }
        return ApiCommonCodeResponseDTO.builder()
                .id(commonCode.getId())
                .groupCode(commonCode.getGroupCode())
                .code(commonCode.getCode())
                .name(commonCode.getName())
                .content(commonCode.getContent())
                .orderNumber(commonCode.getOrderNumber())
                .children(commonCode.getChildren().stream().map(ApiCommonCodeResponseDTO::toDTO).toList())
                .reference(commonCode.getReference01())
                .parentId(parentId)
                .build();
    }

    @JsonIgnore
    public static ApiCommonCodeResponseDTO toDTOWithoutChildren(CommonCode commonCode) {
        Long parentId = null;
        if (commonCode.getParent() != null && !commonCode.getGroupCode().equals("BUSINESS_CATEGORY_1")) {
            parentId = commonCode.getParent().getId();
        }
        return ApiCommonCodeResponseDTO.builder()
                .id(commonCode.getId())
                .groupCode(commonCode.getGroupCode())
                .code(commonCode.getCode())
                .name(commonCode.getName())
                .content(commonCode.getContent())
                .orderNumber(commonCode.getOrderNumber())
                .reference(commonCode.getReference01())
                .parentId(parentId)
                .build();
    }

}
