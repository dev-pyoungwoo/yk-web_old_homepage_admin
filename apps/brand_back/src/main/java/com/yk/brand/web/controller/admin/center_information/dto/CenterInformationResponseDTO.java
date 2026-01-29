package com.yk.brand.web.controller.admin.center_information.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.common.service.file.FileResponseDTO;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CenterInformationResponseDTO {

    @Schema(description = "센터 일련번호", example = "1")
    private Long id;

    @Schema(description = "센터 이름", example = "1")
    private String name;

    @Schema(description = "센터설명", example = "브랜드 사이트입니다.")
    private String description;

    @Schema(description = "domain URL", example = "https://yklawfirm.co.kr/")
    private String domainLink;

    @Schema(description = "상태(사용여부)", example = "ENABLED")
    private UseStatus status;

    @Schema(description = "노출순서", example = "1")
    private int orderNumber;

    @Schema(description = "삭제여부", example = "true")
    private boolean deleted;

    @Schema(description = "카카오톡 URL", example = "https://pf.kakao.com/_xfZNgG")
    private String kakaoUrlLink;

    @Setter
    @Schema(description = "센터 CI 이미지" ,example = "센터 CI 이미지 정보")
    private FileResponseDTO CenterCiImage;

    @Schema(description = "업무분야 seq" ,example = "1")
    private Long businessCategoryId;

    @Setter
    @Schema(description = "sns 정보 목록")
    private List<SnsResponseDTO> snsList = new ArrayList<>();

    @Schema(description = "SEO 정보")
    private String meta;

    private LocalDateTime createdAt;
    private Long createId;
    private LocalDateTime updatedAt;
    private Long updateId;

    /**
     * ENTITY TO DTO
     * @return CenterInformationResponseDTO
     */
    @JsonIgnore
    public static CenterInformationResponseDTO toDTO(CenterInformation centerInformation) {
        return CenterInformationResponseDTO.builder()
                .id(centerInformation.getId())
                .name(centerInformation.getCenterName())
                .description(centerInformation.getDescription())
                .domainLink(centerInformation.getDomainLink())
                .status(centerInformation.getStatus())
                .orderNumber(centerInformation.getOrderNumber())
                .createdAt(centerInformation.getCreatedAt())
                .createId(centerInformation.getCreateId())
                .updatedAt(centerInformation.getUpdatedAt())
                .updateId(centerInformation.getUpdateId())
                .deleted(centerInformation.isDeleted())
                .kakaoUrlLink(centerInformation.getKakaoUrlLink())
                .businessCategoryId(centerInformation.getBusinessCategoryId())
                .meta(centerInformation.getMeta())
                .build();
    }

}
