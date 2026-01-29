package com.yk.brand.web.controller.admin.center.banner.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.app.banner.enums.BannerType;
import com.yk.brand.common.service.file.FileResponseDTO;
import com.yk.brand.entity.Banner;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.web.controller.admin.center_information.dto.CenterInformationResponseDTO;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.List;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class BannerResponseDTO {

    @Schema(description = "배너 일련번호", example = "1")
    private Long id;

    @Schema(description = "제목", example = "배너 테스트")
    private String title;

    @Schema(description = "노출 센터" ,example = "센터 정보")
    private CenterInformationResponseDTO center;

    @Schema(description = "노출 기간(시작일)" ,example = "2026-02-18T07:35:55.587Z")
    private OffsetDateTime startAt;

    @Schema(description = "노출 기간(종료일)" ,example = "2026-02-18T07:35:55.587Z")
    private OffsetDateTime endAt;

    @Schema(description = "링크", example = "https://yklawfirm.co.kr/")
    private String urlLink;

    @Setter
    @Schema(description = "업로드 이미지_PC", example = "1")
    private List<FileResponseDTO> thumbnail;

    @Setter
    @Schema(description = "업로드 이미지_MOBILE", example = "1")
    private List<FileResponseDTO> thumbnailMobile;

    @Schema(description = "상태", example = "ENABLED")
    private UseStatus status;

    @Schema(description = "삭제여부", example = "false")
    private boolean deleted;

    @Schema(description = "노출 순서", example = "1")
    private int orderNumber;

    @Schema(description = "생성일자", example = "2026-02-18T07:35:55.587Z")
    private LocalDateTime createdAt;

    @Schema(description = "생성자", example = "1")
    private Long createId;

    @Schema(description = "수정일자", example = "2026-02-18T07:35:55.587Z")
    private LocalDateTime updatedAt;

    @Schema(description = "수정자", example = "1")
    private Long updateId;

    @Schema(description = "배너 타입", example = "1")
    private BannerType bannerType;

    @JsonIgnore
    public static BannerResponseDTO toDTO(Banner banner) {
        return BannerResponseDTO.builder()
                .id(banner.getId())
                .title(banner.getTitle())
                .center(banner.getCenter() != null ? CenterInformationResponseDTO.toDTO(banner.getCenter()) : null)
                .startAt(banner.getStartAt())
                .endAt(banner.getEndAt())
                .urlLink(banner.getUrlLink())
                .status(banner.getStatus())
                .deleted(banner.isDeleted())
                .orderNumber(banner.getOrderNumber())
                .createdAt(banner.getCreatedAt())
                .createId(banner.getCreateId())
                .updatedAt(banner.getUpdatedAt())
                .updateId(banner.getUpdateId())
                .bannerType(banner.getBannerType())
                .build();
    }
}
