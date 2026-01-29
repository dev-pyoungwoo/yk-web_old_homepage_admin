package com.yk.brand.web.controller.api.center.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.Menu;
import com.yk.brand.entity.mapping.UserMenu;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Builder
@Getter
@ToString
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiMenuResponseDTO {

    @Schema(description = "메뉴 이름", example = "공지사항")
    private String name;

    @Schema(description = "메뉴 url", example = "/member/")
    private String urlSlug;

    /**
     * ENTITY TO DTO
     * @param entity ::
     */
    @JsonIgnore
    public static ApiMenuResponseDTO entityToDto(Menu entity, Long userMenuId) {

        return ApiMenuResponseDTO.builder()
                .name(entity.getName())
                .urlSlug(entity.getUrlSlug())
                .build();
    }

    /**
     * ENTITY TO DTO
     * @param entity
     */
    @JsonIgnore
    public static ApiMenuResponseDTO entityToWithoutChildrenDto(Menu entity) {

        return ApiMenuResponseDTO.builder()
                .name(entity.getName())
                .urlSlug(entity.getUrlSlug())
                .build();
    }

}
