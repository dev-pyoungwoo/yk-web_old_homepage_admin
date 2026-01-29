package com.yk.brand.web.controller.admin.board.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.mapping.BoardContent;
import lombok.*;

@Builder
@Getter @ToString
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class BoardContentDto {
    private String content;
    private String key;

    @JsonIgnore
    public static BoardContentDto entityToDto(BoardContent  content) {
        return BoardContentDto.builder()
                .content(content.getValue())
                .key(content.getKey())
                .build();
    }

    public BoardContent toEntity() {
        return BoardContent.builder()
                .key(key)
                .value(content)
                .build();
    }

}
