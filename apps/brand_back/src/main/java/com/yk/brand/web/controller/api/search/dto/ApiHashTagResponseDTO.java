package com.yk.brand.web.controller.api.search.dto;

import com.yk.brand.entity.HashTag;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApiHashTagResponseDTO {
    @Schema(description = "id", example = "1")
    private Long id;
    
    @Schema(description = "해시태그 키워드", example = "유사수신")
    private String keyword;

    public static ApiHashTagResponseDTO toDTO(HashTag hashTag) {
        return ApiHashTagResponseDTO.builder()
                .id(hashTag.getId())
                .keyword(hashTag.getKeyword())
                .build();
    }
}
