package com.yk.brand.web.controller.admin.center.board.dto;

import com.yk.brand.entity.Board;
import com.yk.brand.enums.CommonGroupType;
import lombok.*;

import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Builder
@AllArgsConstructor @NoArgsConstructor( access = AccessLevel.PROTECTED)
@Getter @ToString
public class BoardResultDto {
    private Long id;
    private String title;
    private String result;
    @Builder.Default
    private Set<Long> lawyers = new HashSet<>();
    private String content;
    private CommonGroupType type;
    private long hit;

    public static BoardResultDto entityToDto(Board board) {

        return BoardResultDto.builder()
                .id(board.getId())
                .title(board.getTitle())
                .result(board.getResult())
                .lawyers(board.getLawyers().stream()
                        .map(lawyerCase -> lawyerCase.getLawyer().getId())
                        .collect(Collectors.toSet())
                )
                .type(board.getType())
                .hit(board.getHit())
                .build();
    }
}
