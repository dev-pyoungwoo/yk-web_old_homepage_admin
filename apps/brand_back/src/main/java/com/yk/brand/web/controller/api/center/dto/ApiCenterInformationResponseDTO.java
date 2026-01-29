package com.yk.brand.web.controller.api.center.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.CenterInformation;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiCenterInformationResponseDTO {
    @Schema(description = "센터 일련번호" ,example = "1")
    private Long id;

    @Schema(description = "센터 명", example = "형사센터")
    private String name;

    @Schema(description = "센터 설명" ,example = "브랜드 사이트 입니다.")
    private String description;

    @Schema(description = "센터 도메인" ,example = "https://www.yklaw.net/drug/")
    private String domainLink;

    @Schema(description = "센터 노출 순서" ,example = "1")
    private int orderNumber;

    @Schema(description = "공통코드(업무분야) seq", example = "1")
    private Long businessCategoryId;

    @Schema(description = "SEO 정보")
    private String meta;

    @Setter
    @Schema(description = "센터 상세정보")
    private CenterDetailContext details;

    @Setter
    @Schema(description = "센터별 배너 이미지")
    private String bannerImagePath;

    /**
     * ENTITY TO DTO
     * @param center    센터 정보
     */
    @JsonIgnore
    public static ApiCenterInformationResponseDTO toDTO(CenterInformation center) {
        return ApiCenterInformationResponseDTO.builder()
                .id(center.getId())
                .name(center.getCenterName())
                .description(center.getDescription())
                .domainLink(center.getDomainLink())
                .orderNumber(center.getOrderNumber())
                .businessCategoryId(center.getBusinessCategoryId())
                .meta(center.getMeta())
                .build();
    }

}
