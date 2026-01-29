package com.yk.brand.web.controller.admin.auth;

import lombok.Data;

@Data
public class LoginRequest {
    private String email;
    private String password;
}
