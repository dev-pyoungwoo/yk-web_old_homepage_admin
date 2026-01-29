package com.yk.brand.app.admin_account;

public record PasswordChange(
        String email,
        String currentPassword,
        String newPassword,
        String confirmPassword
) {
}
