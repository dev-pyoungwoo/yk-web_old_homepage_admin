package com.yk.brand.web.controller.admin.menu;

import com.yk.brand.app.menu.MenuMappingService;
import com.yk.brand.app.menu.repository.MenuMappingRepository;
import com.yk.brand.app.menu.repository.MenuRepository;
import com.yk.brand.entity.mapping.MenuMapping;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.admin.menu.dto.MenuMappingInsertDTO;
import com.yk.brand.web.controller.admin.menu.dto.MenuMappingResponseDTO;
import com.yk.brand.web.controller.admin.menu.dto.MenuMappingUpdateDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin/v1/menu/mapping")
@RequiredArgsConstructor
@Tag(name = "메뉴 > 그룹핑 템플릿")
public class MenuMappingController {

    private final MenuMappingService menuMappingService;

    private final MenuRepository menuRepository;
    private final MenuMappingRepository menuMappingRepository;

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseDTO<List<MenuMappingResponseDTO>> getMenuMappingList() {
        List<MenuMapping> menuMappings = menuMappingRepository.findAll();

        // MenuGroup별로 데이터를 그룹화하여 DTO로 변환
        List<MenuMappingResponseDTO> responseDTOs = menuMappings.stream()
                .map(MenuMappingResponseDTO::entityToDto)
                .collect(Collectors.toCollection(ArrayList::new));
//                .toList();

        return ResponseDTO.<List<MenuMappingResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .timeStamp(LocalDateTime.now())
                .data(responseDTOs) // 최종 데이터 반환
                .build();
    }

    @Transactional(readOnly = true)
    @PostMapping
    public ResponseDTO<List<MenuMappingResponseDTO>> createGroup(@RequestBody MenuMappingInsertDTO menuMappingInsertDTO) {
        //폴더명 중복 체크
        Optional<MenuMapping> existingMapping = menuMappingRepository.findByGroupName(menuMappingInsertDTO.getGroupName());
        if (existingMapping.isPresent()) {
            throw new IllegalArgumentException("이미 존재하는 그룹명입니다: " + menuMappingInsertDTO.getGroupName());
        }

        MenuMapping menuMapping = menuMappingInsertDTO.toEntity();

        //부모 아이디 존재시 바로 하위로 추가
        if(menuMappingInsertDTO.getParentId() != null){
            menuMapping.setParent(menuMappingRepository.findById(menuMappingInsertDTO.getParentId())
                    .orElseThrow(()-> new EntityNotFoundException("parent not found")));
        }

        List<MenuMapping> menuMappings = getValidationReturnMenuMapping(menuMappingInsertDTO.getMenuIds(), menuMappingRepository.save(menuMapping));

        return ResponseDTO.<List<MenuMappingResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(menuMappingRepository.saveAll(menuMappings).stream().map(this::getMenuGroupMappingResponseDTO).toList())
                .build();
    }

    @PatchMapping("{id}")
    @Transactional
    public ResponseDTO<List<MenuMappingResponseDTO>> updateMenuMapping( @PathVariable(value = "id") Long id, @RequestBody MenuMappingUpdateDTO menuMappingUpdateDTO) {
        //id 조회 (객체 불러오기)
        MenuMapping menuMapping = menuMappingRepository.findById(id).orElseThrow(()-> new EntityNotFoundException("menumapping not found"));
        menuMappingRepository.deleteByParentAndMenuIsNotNull(menuMapping);
        menuMapping.setGroupName(menuMappingUpdateDTO.getGroupName());

        //parent 조회
        MenuMapping parentMenuMapping = menuMappingUpdateDTO.getParentId() == null ? null : menuMappingRepository.findById(menuMappingUpdateDTO.getParentId()).orElseThrow(()-> new EntityNotFoundException("parent not found"));
        menuMapping.setParent(parentMenuMapping);

        List<MenuMapping> menuMappings = getValidationReturnMenuMapping(menuMappingUpdateDTO.getMenuIds(), menuMapping);
        menuMappingRepository.saveAll(menuMappings);

        return ResponseDTO.<List<MenuMappingResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(menuMappingRepository.findAll().stream().map(this::getMenuGroupMappingResponseDTO).toList())
                .build();
    }

    @DeleteMapping
    public void deleteMenuGroupMapping() {
        menuMappingRepository.deleteAll();
    }

    public MenuMappingResponseDTO getMenuGroupMappingResponseDTO(MenuMapping menuMapping){
        return MenuMappingResponseDTO.builder()
                .id(menuMapping.getId())
                .groupName(menuMapping.getGroupName())
                .menuName(menuMapping.getMenu() == null ? null : menuMapping.getMenu().getName())
                .menuId(menuMapping.getMenu() == null ? null : menuMapping.getMenu().getId())
                .parentId(menuMapping.getParent() == null ? null : menuMapping.getParent().getId())
                .children(menuMapping.getChildren().stream().map(MenuMappingResponseDTO::entityToDto).toList())
                .build();
    }


    public List<MenuMapping> getValidationReturnMenuMapping(List<Long> menuIds, MenuMapping menuMappings){
        if (menuIds.isEmpty()) {
            throw new IllegalArgumentException("Menu IDs must not be empty.");
        }

        List<MenuMapping> menuMappingList = new ArrayList<>();
        for(Long menuId : menuIds){
            menuMappingList.add(MenuMapping.builder()
                    .menu(menuRepository.findById(menuId).orElseThrow(()-> new EntityNotFoundException("menu not found")))
                    .parent(menuMappings)
                    .build());
        }

        return menuMappingList;
    }
}
