package com.yk.brand.web.controller.admin.common.dto;

import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Builder
@AllArgsConstructor
@NoArgsConstructor( access = AccessLevel.PROTECTED)
@Getter
@Setter
@ToString
public class CommonCodeInsertDTO {

  @NotNull(message = "그룹 코드 필수입니다.")
  @Schema(description = "그룹 코드 ex) CENTER, BRAND", example = "BRAND")
  private String groupCode;  //그룹 코드

  @Schema(description = "코드", example = "dae")
  private String code;    //코드

  @Schema(description = "코드명 ex) 대표변호사, 고문변호사, 파트변호사", example = "대표변호사")
  private String name;    //코드명

  @Schema(description = "내용", example = "대표변호사 멋지셔요")
  private String content; //설명

  @Schema(description = "순서", example = "1")
  private int orderNumber;   //순서

  @Schema(description = "부모 ID", example = "1")
  private Long parentId;

  @Schema(description = "", example = "ENABLED")
  @Enumerated(EnumType.STRING)
  private UseStatus useStatus;

  @Schema(description = "업무분야 - 키워드", example = "키워드1/키워드2")
  private String reference01;

  public CommonCode createEntity() {
    return CommonCode.builder()
            .groupCode(groupCode)
            .code(code)
            .name(name)
            .content(content)
            .useStatus(useStatus)
            .orderNumber(orderNumber)
            .reference01(reference01)
            .build();
  }
}
