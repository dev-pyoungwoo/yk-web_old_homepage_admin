package com.yk.brand.web.controller.api.board.export;

import com.yk.brand.entity.HashTag;
import lombok.Builder;
import lombok.Data;

import java.util.Collection;
import java.util.List;

@Data
@Builder
public class ApiHashTag {
    private Long id;
    private String keyword;

    public static List<ApiHashTag> dto(Collection<HashTag> hashTags) {
        return hashTags.stream().map(ApiHashTag::dto).toList();
    }

    public static ApiHashTag dto(HashTag hashTag) {
        return ApiHashTag.builder()
                .id(hashTag.getId())
                .keyword(hashTag.getKeyword())
                .build();
    }
}
