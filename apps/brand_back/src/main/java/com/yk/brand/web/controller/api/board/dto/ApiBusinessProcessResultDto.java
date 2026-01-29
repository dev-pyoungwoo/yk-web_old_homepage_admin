package com.yk.brand.web.controller.api.board.dto;

import com.yk.brand.entity.BusinessProcess;
import com.yk.brand.enums.BusinessProcessType;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiBusinessProcessResultDto {
    private String title;
    private String content;
    private String type;

    public static ApiBusinessProcessResultDto entityToDto(BusinessProcess businessProcess) {
        return new ApiBusinessProcessResultDto(businessProcess.getTitle(), businessProcess.getContent(), businessProcess.getType());
    }
}
