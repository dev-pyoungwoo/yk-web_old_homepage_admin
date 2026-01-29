package com.yk.brand.web.controller.api.board.dto;

import com.yk.brand.entity.mapping.BoardSection;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiBusinessSectionDto {

    private String title;
    private String content;

    public static ApiBusinessSectionDto entityToDto(BoardSection section) {
        return new ApiBusinessSectionDto(section.getTitle(), section.getContentHtml());
    }
}
