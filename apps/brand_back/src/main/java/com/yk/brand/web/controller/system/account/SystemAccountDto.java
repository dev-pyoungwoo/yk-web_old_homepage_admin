package com.yk.brand.web.controller.system.account;

import com.yk.brand.entity.AdminAccount;

public record SystemAccountDto(
        Long id,
        String name,
        String email,
        String role
) {

    public static SystemAccountDto to(AdminAccount account) {
        return new SystemAccountDto(
                account.getId(),
                account.getName(),
                account.getEmail(),
                account.getRole().name()
        );
    }
}
