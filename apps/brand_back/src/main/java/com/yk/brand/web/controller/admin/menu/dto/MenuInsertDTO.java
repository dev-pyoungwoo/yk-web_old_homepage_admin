package com.yk.brand.web.controller.admin.menu.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.yk.brand.entity.Menu;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MenuInsertDTO {

    @NotBlank(message = "메뉴명을 입력해 주세요")
    @Schema(example = "사이트 관리", description = "메뉴명")
    private String name;

    @Schema(example = "/admin", description = "url slug : SEO 최적화")
    private String urlSlug;

    @Schema(description = "관리자용/사용자용 (boolean)", example = "true")
    @JsonProperty("isAdmin")
    private boolean isAdmin;

    @Builder.Default
    @Schema(description = "상태(사용여부)", example = "ENABLED")
    private UseStatus status = UseStatus.ENABLED;

    /**
     * ENTITY TO DTO
     */
    public Menu toEntity() {
        return Menu.builder()
                .name(name)
                .urlSlug(urlSlug)
                .isAdmin(isAdmin)
                .status(status)
                .build();
    }

}
