package com.yk.brand.web.controller.api.board.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.NaverPlace;
import com.yk.brand.web.controller.admin.branch_information.dto.BranchInformationResponseDTO;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;

@Builder
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiNaverPlaceResponseDTO {

    @Schema(description = "seq", example = "1")
    private Long id;

    @Schema(description = "분사무소 정보", example = "분사무소 정보 ~~")
    private BranchInformationResponseDTO branch;

    @Schema(description = "작성자(아이디)", example = "a****")
    private String writer;

    @Schema(description = "내용", example = "~~~감사합니다.")
    private String content;

    @Schema(description = "등록일", example = "2025-04-24 07:17:24.000000")
    private LocalDateTime createdAt;

    @JsonIgnore
    public static ApiNaverPlaceResponseDTO toDTO(NaverPlace naverPlace) {
        BranchInformationResponseDTO branch = naverPlace.getBranch() != null ?
                BranchInformationResponseDTO.toDTO(naverPlace.getBranch())
                : null;

        return ApiNaverPlaceResponseDTO.builder()
                .id(naverPlace.getId())
                .branch(branch)
                .writer(naverPlace.getWriterName())
                .content(naverPlace.getContent())
                .createdAt(naverPlace.getAuthoredAt()) // 2025-09-23 authoredAt 컬럼 추가로 인한 변경
                .build();
    }

}
