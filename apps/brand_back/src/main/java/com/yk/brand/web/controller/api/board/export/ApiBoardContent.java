package com.yk.brand.web.controller.api.board.export;

import com.yk.brand.entity.mapping.BoardContent;
import lombok.Builder;
import lombok.Data;

import java.util.Collection;
import java.util.List;

@Data
@Builder
public class ApiBoardContent {
    private Long id;
    private String key;
    private String value;

    public static List<ApiBoardContent> dto(Collection<BoardContent> boardContents) {
        return boardContents.stream().map(ApiBoardContent::dto).toList();
    }

    public static ApiBoardContent dto(BoardContent boardContent) {
        return ApiBoardContent.builder()
                .id(boardContent.getId())
                .key(boardContent.getKey())
                .value(boardContent.getValue())
                .build();
    }
}
