package com.yk.brand.web.controller.admin.center.board.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.Board;
import com.yk.brand.enums.CommonGroupType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.LinkedList;
import java.util.List;

@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor( access = AccessLevel.PROTECTED )
@Getter @ToString
public abstract class BoardInsertDto {

    @Schema(description = "제목", example = "업무사례 제목")
    @NotBlank(message = "제목이 존재하지 않습니다.")
    protected String title;

    @Schema(description = "설명", example = "업무사례 설명")
    @NotBlank(message = "설명이 존재하지 않습니다.")
    protected String description;

    @Schema(description = "결과", example = "업무사례 결과")
    @NotBlank(message = "결과를 입력하지 않았습니다.")
    protected String result;

    @Schema(description = "변호사 ids", example = "[1,2,3,4,5]")
    @NotEmpty(message = "변호사 id가 존재하지 않습니다.")
    @Builder.Default
    protected List<Long> lawyers = new LinkedList<>();

    @Schema(description = "내용", example = "컨텐츠 내용")
    protected String content;

    @Schema(description = "게시판의 메인 업무분야 카테고리", example = "1")
    @NotNull(message = "게시판의 업무분야가 존재하지 않습니다.")
    protected Long businessCategory;

    @Setter
    @Builder.Default
    protected List<Long> businessCategories = new LinkedList<>();

    @Setter
    @Builder.Default
    protected List<String> hashTags = new LinkedList<>();

    @JsonIgnore
    public Board toEntity(CommonGroupType type) {
        return Board.builder()
                .title(title)
                .result(result)
                .type(type)
                .build();
    }
}
