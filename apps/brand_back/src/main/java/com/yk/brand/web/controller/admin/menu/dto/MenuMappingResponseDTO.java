package com.yk.brand.web.controller.admin.menu.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.mapping.MenuMapping;
import lombok.*;

import java.util.List;

@Getter
@ToString
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
@Builder
public class MenuMappingResponseDTO {
    private Long id;
    private String groupName;// 그룹명
    private Long menuId;
    private String menuName;//메뉴명
    private Long parentId;
    private List<MenuMappingResponseDTO> children;

    @JsonIgnore
    public static MenuMappingResponseDTO entityToDto(MenuMapping menuMapping) {
        Long parentId = null;

        return MenuMappingResponseDTO.builder()
                .id(menuMapping.getId())
                .groupName(menuMapping.getGroupName())
                .menuName(menuMapping.getMenu() == null ? menuMapping.getGroupName() : menuMapping.getMenu().getName())
                .menuId(menuMapping.getMenu() == null ? null : menuMapping.getMenu().getId())
                .parentId(menuMapping.getParent() == null ? null : menuMapping.getParent().getId())
                .children(menuMapping.getChildren().stream().map(MenuMappingResponseDTO::entityToDto).toList())
                .build();
    }
}


