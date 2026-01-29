package com.yk.brand.web.controller.admin.menu.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.util.List;

@Getter
@ToString
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
@Builder
public class MenuMappingUpdateDTO {

    @Schema(description = "고유 번호", example = "1")
    private Long id;

    @Schema(description = "메뉴아이디", example = "[1,2,3]")
    private List<Long> menuIds;

    @Schema(description = "부모그룹아이디", example = "1")
    private Long parentId;

    @Schema(description = "그룹명", example = "게시판")
    private String groupName;

}


