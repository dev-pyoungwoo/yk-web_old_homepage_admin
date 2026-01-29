package com.yk.brand.web.controller.admin.center.board.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.Board;
import com.yk.brand.enums.CommonGroupType;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;
import lombok.experimental.SuperBuilder;

import java.util.List;

@SuperBuilder
@Getter @ToString
@NoArgsConstructor( access = AccessLevel.PROTECTED )
public class ClientReviewInsertDto extends BoardInsertDto {

    public ClientReviewInsertDto(String title, String description, String result, List<Long> lawyers, String content, Long businessCategory, List<Long> businessCategories, List<String> hashTags) {
        super(title, description, result, lawyers, content, businessCategory, businessCategories, hashTags);
    }

    @JsonIgnore
    public Board toEntity() {
        return super.toEntity(CommonGroupType.CLIENT_REVIEW);
    }
}
