package com.yk.brand.web.controller.admin.board.dto;

import com.yk.brand.web.controller.admin.board.dto.search.BusinessResponseDto;
import com.yk.brand.web.controller.api.board.dto.ApiBusinessProcessResultDto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.util.List;
import java.util.Map;

@Builder
@Getter @ToString
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class BoardBusinessResultDto {

    @Schema(description = "업무분야 게시판 내용", example = "1")
    private BusinessResponseDto content;

    @Schema(description = "업무분야 프로세스")
    private Map<String, List<ApiBusinessProcessResultDto>> process;

}
