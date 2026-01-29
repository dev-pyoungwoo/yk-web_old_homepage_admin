package com.yk.brand.web.controller.admin.board.dto.search;

import com.yk.brand.enums.CommonGroupType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BoardBusinessCondition {
    @Schema(description = "상태", example = "[\n" +
            "    \"ENABLED\",\n" +
            "    \"DISABLED\"\n" +
            "]")
    private List<String> states;

    @Schema(description = "검색 컬럼", example = "content|title")
    private String selectColumn;

    @Schema(description = "검색 키워드", example = "형법")
    private String keyword;

    @DateTimeFormat(pattern = "yyyy-MM-dd")
    @Schema(description = "작성일 시작일" ,example = "2025-03-23 00:00")
    private LocalDate startAt;

    @DateTimeFormat(pattern = "yyyy-MM-dd")
    @Schema(description = "작성일 종료일" ,example = "2025-03-23 00:00")
    private LocalDate endAt;

    @Schema(description = "카테고리 1depth" ,example = "1")
    private String categoryDepth1;

    @Schema(description = "카테고리 2depth" ,example = "64")
    private String categoryDepth2;

    @Schema(description = "게시판 타입" ,example = "MEDIA_NEWS")
    private CommonGroupType type;

    @Schema(description = "게시판 타입 - 언론보도(뉴스, 인터뷰, ...)" ,example = "770")
    private String subType;
}
