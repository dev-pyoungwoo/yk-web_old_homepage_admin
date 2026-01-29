package com.yk.brand.web.controller.admin.center.menu.dto;

import com.yk.brand.entity.mapping.UserMenu;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class UserMenuSaveDTO {

    @Schema(example = "사이트 관리", description = "메뉴명")
    private String name;

    @Schema(example = "사이트 url_slug", description = "/lawyer")
    private String urlSlug;

    @Schema(example = "부모 seq", description = "1")
    private Long parentId;

    @Schema(example = "메뉴 seq", description = "1")
    private Long menuSeq;

    @Schema(example = "키워드", description = "[\"이혼\", \"재산분할청구\"]")
    private String keywords;

    @Schema(example = "상태(사용여부)", description = "ENABLED")
    private UseStatus status;

    @Schema(example = "노출 순서", description = "1")
    private int orderNumber;

    /**
     * ENTITY TO DTO
     */
    public UserMenu toEntity() {
        return UserMenu.builder()
                .name(name)
                .keywords(keywords)
                .orderNumber(orderNumber)
                .status(status)
                .urlSlug(urlSlug)
                .build();
    }

}
