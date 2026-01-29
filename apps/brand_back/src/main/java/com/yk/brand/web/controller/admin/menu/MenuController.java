package com.yk.brand.web.controller.admin.menu;

import com.yk.brand.app.menu.MenuService;
import com.yk.brand.app.menu.repository.MenuRepository;
import com.yk.brand.entity.Menu;
import com.yk.brand.web.controller.admin.menu.dto.MenuInsertDTO;
import com.yk.brand.web.controller.admin.menu.dto.MenuResponseDTO;
import com.yk.brand.web.controller.admin.menu.dto.MenuUpdateDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/menu")
@Tag(name = "메뉴 > 개발자 시스템 메뉴 등록")
public class MenuController {

    private final MenuRepository menuRepository;
    private final MenuService menuService;

    /**
     * 메뉴 전체조회 - 페이징
     */
    @GetMapping
    @Operation(summary = "메뉴 조회", description = "메뉴를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<Page<MenuResponseDTO>> selectMenu(
            @PageableDefault(sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        Page<Menu> allMenus = menuRepository.findAll(pageable);

        /* 총 개수 */
        long totalCount = allMenus.getTotalElements();

        Page<MenuResponseDTO> result = allMenus.map(menu -> {
            long reversedNumber = totalCount - pageable.getOffset() - allMenus.getContent().indexOf(menu);

            MenuResponseDTO dto = MenuResponseDTO.entityToDto(menu);
            dto.setNo(reversedNumber);
            return dto;
        });

        return ResponseDTO.<Page<MenuResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    /**
     * 메뉴 전체조회
     */
    @GetMapping("/all")
    @Operation(summary = "메뉴 조회 - 전체", description = "메뉴를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<List<MenuResponseDTO>> selectMenu() {
        List<Menu> allMenus = menuRepository.findAll();
        return ResponseDTO.<List<MenuResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(allMenus.stream()
                        .map(MenuResponseDTO::entityToDto)
                        .toList())
                .build();
    }

    /**
     * 사용자 메뉴 조회
     */
    @GetMapping("/client/{center_id}")
    @Operation(summary = "사용자 메뉴 조회", description = "메뉴를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<List<MenuResponseDTO>> selectMenu(
            @PathVariable(value = "center_id") Long center_id
    ) {
        List<Menu> allMenus =menuService.selectUserMenuOptions(center_id);
        return ResponseDTO.<List<MenuResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(allMenus.stream()
                        .map(MenuResponseDTO::entityToDto)
                        .toList())
                .build();
    }

    /**
     * 메뉴 등록
     * @param menuInsertDTO :: 등록할 메뉴 정보
     */
    @PostMapping
    @Operation(summary = "메뉴 등록", description = "메뉴를 등록합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "저장 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<MenuResponseDTO> insertMenu(
            @Valid @RequestBody MenuInsertDTO menuInsertDTO
    ) {

        MenuResponseDTO responseDTO = menuService.create(menuInsertDTO.toEntity());

        return ResponseDTO.<MenuResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(responseDTO)
                .build();
    }

    /**
     * 메뉴 수정
     *
     * @param id            :: seq
     * @param menuUpdateDTO :: 수정 정보
     */
    @PatchMapping("/{id}")
    @Operation(summary = "메뉴 수정", description = "메뉴를 수정합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "저장 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<MenuResponseDTO> updateMenu(
            @PathVariable(value = "id") Long id,
            @Valid @RequestBody MenuUpdateDTO menuUpdateDTO
    ) {

        // 1. service 에 보낼 객체 생성
        Menu updateMenu = menuUpdateDTO.toEntity();

        // 2. service 를 통해 entity update
        Menu menu = menuService.update(id, updateMenu);

        return ResponseDTO.<MenuResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(MenuResponseDTO.entityToWithoutChildrenDto(menu))
                .build();
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "메뉴 삭제", description = "메뉴를 삭제합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "삭제 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<String> deleteMenu(@PathVariable(value = "id") Long id) {

        menuService.delete(id);

        return ResponseDTO.<String>builder()
                .code(HttpStatus.NO_CONTENT.value())
                .message("Success")
                .data("삭제되었습니다.")
                .build();
    }

    /**
     * 메뉴 일괄 삭제
     * @param ids :: seq []
     */
    @DeleteMapping
    @Operation(summary = "메뉴 일괄 삭제", description = "메뉴를 삭제합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "삭제 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<String> deleteMenu(@RequestBody List<Long> ids) {

        menuService.bulkDeleteMenus(ids);

        return ResponseDTO.<String>builder()
                .code(HttpStatus.NO_CONTENT.value())
                .message("Success")
                .data("삭제되었습니다.")
                .build();
    }

    /**
     * 메뉴 단건 조회
     * @param id            :: seq
     */
    @GetMapping("/{id}")
    @Operation(summary = "메뉴 단건 조회", description = "메뉴를 좋회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<MenuResponseDTO> selectMenuById(
            @PathVariable(value = "id") Long id
    ) {

        // 메뉴 조회
        Menu menu = menuService.validationMenu(id);

        return ResponseDTO.<MenuResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(MenuResponseDTO.entityToWithoutChildrenDto(menu))
                .build();
    }

}
