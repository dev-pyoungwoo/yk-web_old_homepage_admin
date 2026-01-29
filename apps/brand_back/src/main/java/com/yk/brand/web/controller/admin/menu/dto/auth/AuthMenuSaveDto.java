package com.yk.brand.web.controller.admin.menu.dto.auth;

import jakarta.validation.constraints.NotNull;
import lombok.*;

@Builder
@Getter @ToString
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AuthMenuSaveDto {
    @NotNull(message = "Name Is Required")
    private String name;

    @NotNull(message = "Menu Is Required")
    private Long menuId;

    @NotNull(message = "Manager Is Required")
    private Long managerId;

    private int orderNumber = 99999;
}
