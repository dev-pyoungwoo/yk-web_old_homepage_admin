package com.yk.brand.web.controller.admin.lawyer.dto;

import com.yk.brand.entity.Lawyer;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LawyerSelectDTO {
    @Schema(description = "구성원 일련번호", example = "1")
    private Long id;

    @Schema(description = "구성원 성함", example = "홍길동이")
    private String text;
    
    @Schema(description = "구성원 상세정보(지사정보)", example = "수원 분사무소")
    private String detail;

    public static LawyerSelectDTO toDTO(Lawyer lawyer) {
        return LawyerSelectDTO.builder()
                .id(lawyer.getId())
                .text(lawyer.getName())
                .detail(lawyer.getBranchInformation() != null ? lawyer.getBranchInformation().getBranchName() : null)
                .build();
    }
}
