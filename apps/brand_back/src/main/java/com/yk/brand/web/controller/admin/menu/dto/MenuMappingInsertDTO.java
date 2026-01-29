package com.yk.brand.web.controller.admin.menu.dto;

import com.yk.brand.entity.mapping.MenuMapping;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.util.List;

@Getter
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
@Builder
public class MenuMappingInsertDTO {

    @Schema(description = "부모 아이디", example = "1")
    private Long parentId;

    @Schema(description = "메뉴아이디", example = "[1,2,3]")
    private List<Long> menuIds;

    @Schema(description = "그룹명", example = "게시판")
    private String groupName;

    public MenuMapping toEntity(){
        return MenuMapping.builder()
                .groupName(groupName)
                .build();
    }

}


