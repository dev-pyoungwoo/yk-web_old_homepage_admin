package com.yk.brand.web.controller.api.center.dto;

import com.yk.brand.entity.mapping.UserMenu;
import com.yk.brand.enums.UseStatus;
import lombok.*;

import java.util.List;

@Builder
@Getter
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiCenterClientMenuResponseDTO {
    private Long id;
    private String name;
    private int orderNumber;
    private List<ApiCenterClientMenuResponseDTO> children;
    private Long parentId;
    private ApiMenuResponseDTO menu;
    private String keywords;
    private String meta;
    private String breadCrumbs;
    private String urlSlug;

    public static ApiCenterClientMenuResponseDTO entityToDto(UserMenu userMenu) {
        return ApiCenterClientMenuResponseDTO.builder()
                .id(userMenu.getId())
                .name(userMenu.getName())
                .orderNumber(userMenu.getOrderNumber())
                .keywords(userMenu.getKeywords())
                .breadCrumbs(userMenu.getBreadcrumbs())
                .urlSlug(userMenu.getUrlSlug())
                .children(userMenu.getChildren() == null ?
                        null :
                        userMenu.getChildren().stream()
                                .filter(menu -> menu.getMenu() != null && menu.getMenu().getStatus() != UseStatus.DISABLED)
                                .map(ApiCenterClientMenuResponseDTO::entityToDto).toList())
                .parentId(userMenu.getParent() == null ? null : userMenu.getParent().getId())
                .menu(userMenu.getMenu() == null ? null : ApiMenuResponseDTO.entityToDto(userMenu.getMenu(), userMenu.getId()))
                .meta(userMenu.getMeta())
                .build();
    }
}
