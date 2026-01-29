package com.yk.brand.web.controller.admin.counseling.dto.search;

import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.CounselingPageType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CounselingCondition {
    //TODO 상담 검색 조건 아직 확인이 안되는 상황 확인 필요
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

    @Schema(description = "상담 타입" ,example = "COUNSELING_PAGE")
    private CounselingPageType type;

}
