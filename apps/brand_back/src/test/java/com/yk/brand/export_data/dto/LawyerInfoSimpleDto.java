package com.yk.brand.export_data.dto;

import com.yk.brand.entity.Lawyer;

public record LawyerInfoSimpleDto(
        String name
) {

    public static LawyerInfoSimpleDto toDto(Lawyer lawyer) {
        return new LawyerInfoSimpleDto(lawyer.getName());
    }
}
