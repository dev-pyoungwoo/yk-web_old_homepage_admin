package com.yk.brand.web.controller.admin.menu.dto.auth;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.mapping.AdminMenu;
import lombok.*;

import java.util.List;

@Builder
@Getter @ToString
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AuthMenuResultDto {
    private Long id;
    private String name;
    private String urlSlug;
    private long orderNumber;
    private List<AuthMenuResultDto> children;

    public boolean isDirectory() {
        return urlSlug == null;
    }

    @JsonIgnore
    public static AuthMenuResultDto toEntity(AdminMenu adminMenu) {
        return AuthMenuResultDto.builder()
                .id(adminMenu.getId())
                .name(adminMenu.getName())
                .urlSlug(adminMenu.getMenu() != null ? adminMenu.getMenu().getUrlSlug() : null)
                .orderNumber(adminMenu.getOrderNumber())
                .children(adminMenu.getChildren().stream().map(AuthMenuResultDto::toEntity).toList())
                .build();
    }
}
