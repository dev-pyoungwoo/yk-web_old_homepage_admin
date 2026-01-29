package com.yk.brand.web.controller.api.board.dto;

import com.yk.brand.entity.Lawyer;
import lombok.*;
import lombok.extern.slf4j.Slf4j;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Slf4j
@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiBoardLawyerDto {
    private Long id;
    private String name;
    private String subFix;
    private String url;
    private List<Long> business;

    public static ApiBoardLawyerDto entityToDto(Lawyer lawyer) {
        return ApiBoardLawyerDto.builder()
                .id(lawyer.getId())
                .name(lawyer.getName())
                .subFix(lawyer.getCareer())
                .url(lawyer.getImagesUrl())
                .business(stringToList(lawyer.getBusiness()))
                .build();
    }

    private static List<Long> stringToList(String jsonArray) {

        try {
            String[] array = jsonArray.substring(1, jsonArray.length() - 1).split(",");

            return Arrays.stream(array)
                    .map(str -> Long.parseLong(str.trim()))
                    .toList();
        }catch (Exception e) {
            log.error("변호사 업무분야 매핑 에러 => {}", e.getMessage());
            return Collections.emptyList();
        }
    }
}
