package com.yk.brand.web.controller.admin.common.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.*;

import java.util.List;

@Builder
@AllArgsConstructor
@NoArgsConstructor( access = AccessLevel.PROTECTED)
@Getter
@Setter
@ToString
public class CommonCodeResponseDTO {

  @Schema(description = "id", example = "1")
  private Object id;

  @Schema(description = "그룹 코드 ex) CENTER, BRAND", example = "BRAND")
  private String groupCode;  //그룹 코드

  @Schema(description = "코드", example = "dae")
  private String code;    //코드

  @Schema(description = "코드명 ex) 대표변호사, 고문변호사, 파트변호사", example = "대표변호사")
  private String name;    //코드명

  @Schema(description = "설명", example = "대표변호사 멋지셔요")
  private String content; //설명

  @Schema(description = "순서", example = "1")
  private int orderNumber;   //순서

  @Schema(description = "사용여부", example = "ENABLED")
  @Enumerated(EnumType.STRING)
  private UseStatus useStatus;

  @Schema(description = "부모 ID", example = "1")
  private Long parentId;

  @Schema(description = "하위 Depth", example = "[{id: 1, name: ''}]")
  private List<CommonCodeResponseDTO> children;

  @Schema(description = "업무분야 keyword", example = "키워드1/키워드2")
  private String reference01;

  @JsonIgnore
  public static CommonCodeResponseDTO entityToDto(CommonCode commonCode) {
    Long parentId = null;

    if(commonCode.getParent() != null) {
      parentId = commonCode.getParent().getId();
    }

    return CommonCodeResponseDTO.builder()
            .id(commonCode.getId())
            .groupCode(commonCode.getGroupCode())
            .code(commonCode.getCode())
            .name(commonCode.getName())
            .code(commonCode.getCode())
            .content(commonCode.getContent())
            .useStatus(commonCode.getUseStatus())
            .orderNumber(commonCode.getOrderNumber())
            .parentId(parentId)
            .children(commonCode.getChildren().stream().map(CommonCodeResponseDTO::entityToDto).toList())
            .reference01(commonCode.getReference01())
            .build();
  }

  @JsonIgnore
  public static CommonCodeResponseDTO entityToTargetDto(CommonCode commonCode) {
    Long parentId = null;

    if(commonCode.getParent() != null) {
      parentId = commonCode.getParent().getId();
    }

    return CommonCodeResponseDTO.builder()
            .id(commonCode.getId())
            .groupCode(commonCode.getGroupCode())
            .code(commonCode.getCode())
            .name(commonCode.getName())
            .code(commonCode.getCode())
            .content(commonCode.getContent())
            .useStatus(commonCode.getUseStatus())
            .orderNumber(commonCode.getOrderNumber())
            .parentId(parentId)
            .reference01(commonCode.getReference01())
            .build();
  }
}
