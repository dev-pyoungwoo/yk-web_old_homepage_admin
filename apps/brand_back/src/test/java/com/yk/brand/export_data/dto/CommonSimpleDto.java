package com.yk.brand.export_data.dto;

import com.yk.brand.common.entity.CommonCode;

public record CommonSimpleDto(
        String name
) {

    public static CommonSimpleDto of(CommonCode commonCode) {
        if (commonCode == null) {
            return null;
        }
        return new CommonSimpleDto(commonCode.getName());
    }
}
