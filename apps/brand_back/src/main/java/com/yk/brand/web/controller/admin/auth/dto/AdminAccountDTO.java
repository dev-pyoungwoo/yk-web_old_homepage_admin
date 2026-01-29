package com.yk.brand.web.controller.admin.auth.dto;

import com.yk.brand.enums.AdminRole;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AdminAccountDTO {
    @Schema(description = "관리자 seq", example = "")
    private Long id;

    @Schema(description = "이름", example = "1")
    private String name;

    @Schema(description = "역할", example = "1")
    private AdminRole role;

    @Schema(description = "계정(이메일)", example = "1")
    private String email;
}
