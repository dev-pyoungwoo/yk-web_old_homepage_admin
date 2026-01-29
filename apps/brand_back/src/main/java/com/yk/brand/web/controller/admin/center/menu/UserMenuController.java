package com.yk.brand.web.controller.admin.center.menu;

import com.yk.brand.app.menu.UserMenuService;
import com.yk.brand.app.menu.repository.UserMenuRepository;
import com.yk.brand.entity.mapping.UserMenu;
import com.yk.brand.web.controller.admin.center.menu.dto.UserMenuResponseDTO;
import com.yk.brand.web.controller.admin.center.menu.dto.UserMenuSaveDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/user-menu/{centerSeq}")
@Tag(name = "센터 > 메뉴")
public class UserMenuController {

    private final UserMenuRepository userMenuRepository;
    private final UserMenuService userMenuService;

    /**
     * 메뉴 전체조회 - 카테고리(1DEPTH MENU)
     */
    @GetMapping
    @Operation(summary = "메뉴 조회", description = "메뉴를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    useReturnTypeSchema = true)
    })
    @Transactional
    public ResponseDTO<List<UserMenuResponseDTO>> selectMenu(
            @PathVariable("centerSeq") Long centerId
    ) {
        List<UserMenu> allMenus = userMenuRepository.findFetchAllByCenterId(centerId);
        return ResponseDTO.<List<UserMenuResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(allMenus.stream()
                        .map(UserMenuResponseDTO::toDTO)
                        .sorted(Comparator.comparing(UserMenuResponseDTO::getOrderNumber))
                        .toList())
                .build();
    }

    /**
     * 메뉴 등록
     *
     * @param menuSaveDTO :: 등록할 메뉴 정보
     */
    @PostMapping
    @Transactional
    @Operation(summary = "메뉴 등록", description = "메뉴를 등록합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "저장 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<UserMenuResponseDTO> insertUserMenu(
            @Valid @RequestBody UserMenuSaveDTO menuSaveDTO,
            @PathVariable("centerSeq") Long centerId) {

        UserMenu userMenu = userMenuService.create(
                menuSaveDTO.toEntity(),
                centerId,
                menuSaveDTO.getMenuSeq(),
                menuSaveDTO.getParentId()
        );

        UserMenuResponseDTO result = UserMenuResponseDTO.toDTO(userMenu);

        return ResponseDTO.<UserMenuResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    /**
     * 메뉴 수정
     *
     * @param id          :: seq
     * @param menuSaveDTO :: 수정 정보
     */
    @PatchMapping("/{id}")
    @Transactional
    @Operation(summary = "메뉴 수정", description = "메뉴를 수정합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "저장 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<UserMenuResponseDTO> updateMenu(
            @PathVariable(value = "id") Long id,
            @Valid @RequestBody UserMenuSaveDTO menuSaveDTO,
            @PathVariable("centerSeq") Long centerId
    ) {

        UserMenu userMenu = userMenuService.update(
                menuSaveDTO.toEntity(),
                id,
                menuSaveDTO.getParentId()
        );

        UserMenuResponseDTO responseDTO = UserMenuResponseDTO.toDTO(userMenu);

        return ResponseDTO.<UserMenuResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(responseDTO)
                .build();
    }

    /**
     * 메뉴 일괄 삭제
     *
     * @param ids :: seq []
     */
    @DeleteMapping
    @Operation(summary = "메뉴 일괄 삭제", description = "메뉴를 삭제합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "삭제 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<String> deleteUserMenu(
            @RequestBody List<Long> ids,
            @PathVariable("centerSeq") Long centerId
    ) {

        userMenuService.bulkDeleteMenus(ids);

        return ResponseDTO.<String>builder()
                .code(HttpStatus.NO_CONTENT.value())
                .message("Success")
                .data("삭제되었습니다.")
                .build();
    }

}
