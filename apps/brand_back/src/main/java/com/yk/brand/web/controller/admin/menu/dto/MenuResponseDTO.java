package com.yk.brand.web.controller.admin.menu.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.yk.brand.entity.Menu;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;

@Builder
@Getter
@ToString
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MenuResponseDTO {

    @Setter
    @Schema(description = "데이터 넘버링", example = "144")
    private Long no;

    @Schema(description = "seq", example = "1")
    private Long id;

    @Schema(description = "메뉴 이름", example = "공지사항")
    private String name;

    @Schema(description = "메뉴 url", example = "/member/")
    private String urlSlug;

    @Schema(description = "상태", example = "ENABLED")
    private UseStatus status;

    @Schema(description = "관리자용/사용자용 (boolean)", example = "true")
    @JsonProperty("isAdmin")
    private boolean isAdmin;

    @Schema(description = "생성일자" ,example = "2025-03-23 00:00")
    private LocalDateTime createdAt;

    @Schema(description = "생성자" ,example = "1")
    private Long createId;

    @Schema(description = "수정일자" ,example = "2025-03-23 00:00")
    private LocalDateTime updatedAt;

    @Schema(description = "수정자" ,example = "1")
    private Long updateId;

    /**
     * ENTITY TO DTO
     * @param entity :: DTO 변환 객체
     */
    @JsonIgnore
    public static MenuResponseDTO entityToDto(Menu entity) {
        if (entity == null) return null;
        return MenuResponseDTO.builder()
                .id(entity.getId())
                .name(entity.getName())
                .urlSlug(entity.getUrlSlug())
                .status(entity.getStatus())
                .isAdmin(entity.isAdmin())
                .createdAt(entity.getCreatedAt())
                .createId(entity.getCreateId())
                .updatedAt(entity.getUpdatedAt())
                .updateId(entity.getUpdateId())
                .build();
    }

    /**
     * ENTITY TO DTO
     * @param entity
     */
    @JsonIgnore
    public static MenuResponseDTO entityToWithoutChildrenDto(Menu entity) {

        return MenuResponseDTO.builder()
                .id(entity.getId())
                .name(entity.getName())
                .urlSlug(entity.getUrlSlug())
                .status(entity.getStatus())
                .isAdmin(entity.isAdmin())
                .createdAt(entity.getCreatedAt())
                .createId(entity.getCreateId())
                .updatedAt(entity.getUpdatedAt())
                .updateId(entity.getUpdateId())
                .build();
    }

}
