package com.yk.brand.web.controller.api.board.export;

import com.yk.brand.entity.BusinessProcess;
import lombok.Builder;
import lombok.Data;

@Builder
@Data
public class ApiBusinessProcess {
    private Long businessId;
    private String title;
    private String content;
    private String type;

    public static ApiBusinessProcess entityToDto(BusinessProcess businessProcess) {
        return ApiBusinessProcess.builder()
                .businessId(businessProcess.getBusinessId())
                .title(businessProcess.getTitle())
                .content(businessProcess.getContent())
                .type(businessProcess.getType())
                .build();
    }
}
