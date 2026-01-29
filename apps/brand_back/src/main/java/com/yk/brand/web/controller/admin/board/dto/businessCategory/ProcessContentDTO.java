package com.yk.brand.web.controller.admin.board.dto.businessCategory;

import com.yk.brand.entity.BusinessProcess;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter
@Builder
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class ProcessContentDTO {
    @Schema(description = "업무분야 seq", example = "1")
    private String businessCategorySeq;

    @Schema(description = "업무분야 type", example = "PROCESS1")
    private String type;

    @Schema(description = "업무분야 프로세스 소제목")
    private String title;

    @Schema(description = "업무분야 프로세스 콘텐츠")
    private String content;

    /**
     * DTO TO ENTITY
     * @param businessId :: 업무분야 SEQ
     */
    public BusinessProcess toEntity(Long businessId) {
        return BusinessProcess.builder()
                .businessId(businessId)
                .type(type)
                .title(title)
                .content(content)
                .build();
    }
}
