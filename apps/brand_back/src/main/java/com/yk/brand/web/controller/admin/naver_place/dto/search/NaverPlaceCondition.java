package com.yk.brand.web.controller.admin.naver_place.dto.search;

import com.yk.brand.enums.CommonGroupType;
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
public class NaverPlaceCondition {
    @DateTimeFormat(pattern = "yyyy-MM-dd")
    @Schema(description = "작성일 시작일" ,example = "2025-03-23")
    private LocalDate startAt;

    @DateTimeFormat(pattern = "yyyy-MM-dd")
    @Schema(description = "작성일 종료일" ,example = "2025-03-23")
    private LocalDate endAt;

    @Schema(description = "분사무소 id" ,example = "67")
    private String branchId;
}
