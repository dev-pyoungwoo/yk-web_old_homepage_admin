package com.yk.brand.web.controller.admin.board.dto;

import com.yk.brand.web.controller.admin.board.dto.search.BusinessResponseDto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Builder
@Getter @ToString
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class BoardClientReviewResultDto {

    @Schema(description = "의뢰인후기 게시판 내용", example = "1")
    private BusinessResponseDto content;

}
