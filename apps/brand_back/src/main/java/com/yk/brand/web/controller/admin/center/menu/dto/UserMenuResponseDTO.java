package com.yk.brand.web.controller.admin.center.menu.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.mapping.UserMenu;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.web.controller.admin.menu.dto.MenuResponseDTO;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Builder
@Getter
@ToString
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UserMenuResponseDTO {

    @Setter
    @Schema(description = "데이터 넘버링", example = "144")
    private Long no;

    @Schema(description = "seq", example = "1")
    private Long id;

    @Schema(description = "메뉴 이름", example = "점메추")
    private String name;

    @Schema(description = "title 태그", example = "형사전문변호사|형사센터")
    private String title;

    @Schema(description = "추천 키워드(검색어)", example = "[맛집, 점심]")
    private String keywords;

    @Schema(description = "노출 순서", example = "1")
    private int orderNumber;

    @Schema(description = "사용 여부", example = "ENABLED")
    private UseStatus status;

    @Schema(description = "부모 seq", example = "0")
    private Long parentId;

    @Schema(description = "센터 seq", example = "1")
    private Long centerSeq;

    @Schema(description = "메뉴 seq", example = "1")
    private MenuResponseDTO menu;

    @Schema(description = "메뉴 urlSlug", example = "1")
    private String urlSlug;

    @Schema(description = "하위 메뉴")
    private List<UserMenuResponseDTO> children = new ArrayList<>();

    @Schema(description = "SEO 정보")
    private String meta;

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
     * @param userMenu :: 사용자 메뉴 ENTITY
     */
    @JsonIgnore
    public static UserMenuResponseDTO toDTO(UserMenu userMenu) {

        return UserMenuResponseDTO.builder()
                .id(userMenu.getId())
                .name(userMenu.getName())
                .urlSlug(userMenu.getUrlSlug())
                .keywords(userMenu.getKeywords())
                .orderNumber(userMenu.getOrderNumber())
                .status(userMenu.getStatus())
                .parentId(userMenu.getParent() != null ? userMenu.getParent().getId() : null)
                .centerSeq(userMenu.getCenter().getId())
                .menu(MenuResponseDTO.entityToDto(userMenu.getMenu()))
                .meta(userMenu.getMeta())
                .children(
                        userMenu.getChildren() == null ? List.of() :
                                userMenu.getChildren().stream()
                                        .map(UserMenuResponseDTO::toDTO)
                                        .sorted(Comparator.comparingInt(UserMenuResponseDTO::getOrderNumber))
                                        .toList()
                )
                .createdAt(userMenu.getCreatedAt())
                .createId(userMenu.getCreateId())
                .updatedAt(userMenu.getUpdatedAt())
                .updateId(userMenu.getUpdateId())
                .build();
    }
}
