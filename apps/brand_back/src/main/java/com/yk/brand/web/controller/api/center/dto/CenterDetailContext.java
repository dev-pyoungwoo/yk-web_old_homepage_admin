package com.yk.brand.web.controller.api.center.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

public record CenterDetailContext(
        @Schema(description = "센터 배너 목록")
        List<ApiCenterBannerResponseDTO> banner,

        @Schema(description = "센터 팝업 목록")
        List<ApiCenterPopupResponseDTO> popup,

        @Schema(description = "센터 SNS 목록")
        List<ApiSnsResponseDTO> sns,

        @Schema(description = "센터 메뉴 목록")
        List<ApiCenterClientMenuResponseDTO> menu
) {}
