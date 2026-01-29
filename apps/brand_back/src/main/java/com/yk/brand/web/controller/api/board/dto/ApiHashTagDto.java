package com.yk.brand.web.controller.api.board.dto;

import com.yk.brand.entity.mapping.BoardHashTag;
import lombok.*;

@Builder
@Getter
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiHashTagDto {
    private Long id;
    private String keyword;

    public static ApiHashTagDto hashTagMappingToDto(BoardHashTag mapping) {
        return ApiHashTagDto.builder()
                .id(mapping.getHashTag().getId())
                .keyword(mapping.getHashTag().getKeyword())
                .build();
    }
}
