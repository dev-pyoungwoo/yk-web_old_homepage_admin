package com.yk.brand.web.controller.admin.board.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.app.board.enums.BusinessFields;
import com.yk.brand.common.service.file.FileResponseDTO;
import com.yk.brand.entity.Board;
import com.yk.brand.entity.mapping.BoardContent;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;

@Builder
@AllArgsConstructor
@NoArgsConstructor( access = AccessLevel.PROTECTED)
@Getter
@ToString
public class BoardListResultDto {
    @Setter
    @Schema(description = "게시글 순번", example = "1")
    private int no;

    @Schema(description = "게시글 일련번호", example = "1")
    private Long id;

    @Schema(description = "업무분야 제목", example = "강간")
    private String title;

    @Schema(description = "내용", example = "~~~~")
    private String content;

    @Schema(description = "상태", example = "ENABLED")
    private UseStatus status;

    @Schema(description = "생성일자" ,example = "2025-03-23 00:00")
    private ZonedDateTime createdAt;

    @Schema(description = "조회수" ,example = "100")
    private long hit;

    @Schema(description = "1차 업무분야 코드명" ,example = "성범죄")
    private String parentCodeName;

    @Schema(description = "2차 업무분야 코드명" ,example = "강간")
    private String codeName;

    @Schema(description = "2차 업무분야 코드" ,example = "1")
    private Long codeId;

    @Schema(description = "서브타입 코드명" ,example = "뉴스")
    private String subTypeName;

    @Schema(description = "입장" ,example = "100")
    private String subTitle;

    @Setter
    @Schema(description = "썸네일 이미지" ,example = "등록한 이미지 정보")
    private FileResponseDTO thumbnail;

    @Schema(description = "언론보도 작성일자" ,example = "2025-03-23 00:00")
    private LocalDateTime publishedAt;

    /**
     * 생성자 함수
     */
    public BoardListResultDto(Long id, String title, UseStatus status, LocalDateTime createdAt, long hit, String parentCodeName, String codeName, String subTitle, String subTypeName, LocalDateTime publishedAt, Long codeId) {
        this.id = id;
        this.title = title;
        this.status = status;
        this.createdAt = createdAt.atZone(ZoneId.of("UTC"));
        this.hit = hit;
        this.parentCodeName = parentCodeName;
        this.codeName = codeName;
        this.codeId = codeId;
        this.subTitle = subTitle;
        this.subTypeName = subTypeName;
        this.publishedAt = publishedAt;
    }

    public static BoardListResultDto entityToDto(Board board) {
        BoardContent boardContent = board.getContents().stream()
                .filter(BoardListResultDto::isFirstContent)
                .findAny()
                .orElse(null);

        return BoardListResultDto.builder()
                .id(board.getId())
                .title(board.getTitle())
                .content(boardContent == null ? "" : boardContent.getValue())
                .status(board.getStatus())
                .build();
    }

    @JsonIgnore
    private static boolean isFirstContent(BoardContent boardContent) {
        return (BusinessFields.CONCEPT_SUB_CONTENT.name() + "1").equals(boardContent.getKey());
    }

}
