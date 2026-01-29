package com.yk.brand.web.controller.admin.menu;

import com.yk.brand.app.admin_account.repository.AdminAccountRepository;
import com.yk.brand.app.menu.AdminMenuService;
import com.yk.brand.app.menu.repository.AdminMenuRepository;
import com.yk.brand.app.menu.repository.MenuRepository;
import com.yk.brand.entity.AdminAccount;
import com.yk.brand.entity.Menu;
import com.yk.brand.entity.mapping.AdminMenu;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.admin.menu.dto.auth.AuthMenuResultDto;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;

@RestController
@RequestMapping("/admin/v1/menu/auth")
@Transactional
@RequiredArgsConstructor
@Tag(name = "메뉴 > 관리자 메뉴 설정")
public class AuthMenuController {
    private final AdminMenuService adminMenuService;
    private final AdminMenuRepository adminMenuRepository;

    private final MenuRepository menuRepository;
    private final AdminAccountRepository adminAccountRepository;

    @Operation(summary = "메뉴 권한 관리자별 메뉴 조회")
    @GetMapping("/{authAccountId}")
    public ResponseDTO<?> findAccountMenus(@PathVariable("authAccountId") Long authAccountId) {
        AdminAccount findAccount = adminAccountRepository.findById(authAccountId)
                .orElseThrow(() -> new EntityNotFoundException("없는 사용자입니다."));

        return ResponseDTO.<List<AuthMenuResultDto>>builder()
                .data(findAccount.getMenus().stream()
                        .filter(entity -> entity.getParent() == null)
                        .map(AuthMenuResultDto::toEntity)
                        .toList())
                .message("SUCCESS")
                .build();
    }

    @Operation(summary = "메뉴 폴더 생성")
    @PostMapping("/{authAccountId}")
    public ResponseDTO<?> createAdminMenuDirectory(
            @PathVariable("authAccountId") Long accountId,
            @RequestParam("name") String name,
            @RequestParam(value = "parentId", required = false) Long parentId,
            @RequestParam(value = "orderNumber", required = false, defaultValue = "999999") Long orderNUmber
    ) {

        AdminMenu adminMenuDirectory = adminMenuService.createAdminMenuDirectory(name, accountId, parentId, orderNUmber);

        return ResponseDTO.<Long>builder()
                .data(adminMenuDirectory.getId())
                .code(HttpStatus.OK.value())
                .message("SUCCESS")
                .build();
    }

    @Operation(summary = "메뉴 폴더에 메뉴 추가")
    @PostMapping("/{authAccountId}/{parentId}")
    public ResponseDTO<?> addAuthMenuItem(
            @PathVariable("authAccountId") Long authAccountId,
            @PathVariable("parentId") Long parentId,
            @RequestParam("menuId") Long menuId,
            @RequestParam(value = "name",required = false) String name,
            @RequestParam(value = "orderNumber", required = false, defaultValue = "999999") Long orderNUmber
    ) {

        AdminMenu saveMenuItem = adminMenuService.addDirectoryMenuItem(authAccountId, parentId, menuId, name, orderNUmber);

        return ResponseDTO.<Long>builder()
                .data(saveMenuItem.getId())
                .message("SUCCESS")
                .build();
    }

    @Operation(summary = "메뉴 권한 관리자 메뉴 수정")
    @PatchMapping("/{authAccountId}/{adminMenuId}")
    public ResponseDTO<?> addAuthMenuChange(
            @PathVariable("authAccountId") Long authAccountId,
            @PathVariable("adminMenuId") Long adminMenuId,
            @RequestParam(value = "menuId", required = false) Long changeMenuId,
            @RequestParam(value = "name",required = false) String name,
            @RequestParam(value = "orderNumber", required = false, defaultValue = "999999") Long orderNUmber
    ) {
        AdminMenu changeMenu = adminMenuService.changeMenu(authAccountId, adminMenuId, changeMenuId, name, orderNUmber);
        return ResponseDTO.<Long>builder()
                .data(changeMenu.getId())
                .message("SUCCESS")
                .build();
    }

    @Operation(summary = "메뉴 권한 관리자 메뉴 삭제")
    @DeleteMapping("/{authAccountId}/{menuId}")
    public ResponseDTO<?> deleteMenu(
            @PathVariable("authAccountId") Long authAccountId,
            @PathVariable("menuId") Long menuId
    ) {
        Long deletedId = adminMenuService.deleteMenu(authAccountId, menuId);
        return ResponseDTO.<Long>builder()
                .data(deletedId)
                .message("SUCCESS")
                .build();
    }
}
