package com.yk.brand.web.controller.admin.counseling.dto;

import com.yk.brand.web.controller.admin.board.dto.search.BusinessResponseDto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Builder
@Getter
@ToString
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CounselingSearchResponseDTO {

    @Schema(description = "상담신청 페이징", example = "1")
    private CounselingResponseDTO content;

}