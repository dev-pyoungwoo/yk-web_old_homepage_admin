package com.yk.brand.app.menu;


import com.yk.brand.app.admin_account.repository.AdminAccountRepository;
import com.yk.brand.app.menu.repository.AdminMenuRepository;
import com.yk.brand.app.menu.repository.MenuRepository;
import com.yk.brand.entity.AdminAccount;
import com.yk.brand.entity.Menu;
import com.yk.brand.entity.mapping.AdminMenu;
import com.yk.brand.exception.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.util.StringUtils.hasText;


@Service
@Transactional
@RequiredArgsConstructor
public class AdminMenuService {
    private final AdminMenuRepository adminMenuRepository;
    private final MenuRepository menuRepository;
    private final AdminAccountRepository adminAccountRepository;


    // 관리자 메뉴 디렉토리 생성
    public AdminMenu createAdminMenuDirectory(String name, Long accountId, Long parentId, Long orderNumber) {
        AdminAccount managerAccount = adminAccountRepository
                .findById(accountId)
                .orElseThrow(() -> new EntityNotFoundException("사용자는 필수입니다."));

        AdminMenu parentMenu = parentId == null
                ? null
                : adminMenuRepository
                .findByAccountIdAndId(accountId, parentId)
                .orElseThrow(() -> new EntityNotFoundException("상위 디렉토리는 필수입니다."));

        AdminMenu createDirectoryMenu = AdminMenu.builder()
                .name(name)
                .account(managerAccount)
                .orderNumber(orderNumber)
                .build();

        if(parentMenu != null) parentMenu.addItem(createDirectoryMenu);

        return adminMenuRepository.save(createDirectoryMenu);
    }

    // 관리자 메뉴 디렉토리 하위에 메뉴 item 등록
    public AdminMenu addDirectoryMenuItem(Long accountId, Long parentId, Long menuId, String name, Long orderNumber) {
        AdminMenu directoryMenu = adminMenuRepository.findByAccountIdAndId(accountId, parentId)
                .orElseThrow(() -> new EntityNotFoundException("메뉴 등록은 디렉토리가 필수입니다."));

        Menu menu = menuRepository.findById(menuId)
                .orElseThrow(() -> new EntityNotFoundException("메뉴 등록시 메뉴 정보가 필수입니다."));

        directoryMenu.addItem(AdminMenu.builder()
                .name(hasText(name) ? name : menu.getName())
                .menu(menu)
                .orderNumber(orderNumber)
                .build());

        return directoryMenu;
    }

    public AdminMenu changeMenu(Long accountId, Long adminMenuId, Long changeMenuId, String name, Long orderNUmber) {
        AdminMenu findAdminMenu = adminMenuRepository.findByAccountIdAndId(accountId, adminMenuId)
                .orElseThrow(() -> new EntityNotFoundException("사용자에 해당 메뉴가 존재하지 않습니다."));

        Menu findMenu = changeMenuId == null ? null : menuRepository.findById(changeMenuId)
                .orElseThrow(() -> new EntityNotFoundException("존재하지 않는 메뉴입니다."));

        findAdminMenu.setName(hasText(name) ? name : findMenu == null ? null : findMenu.getName());
        findAdminMenu.setOrderNumber(orderNUmber);

        if(findMenu != null) findAdminMenu.setMenu(findMenu);

        return findAdminMenu;
    }

    // 관리자 메뉴 삭제
    public Long deleteMenu(Long accountId, Long deleteId) {
        AdminMenu deleteMenu = adminMenuRepository.findByAccountIdAndId(accountId,deleteId)
                .orElseThrow(() -> new EntityNotFoundException("존재하지 않습니다."));

        deleteMenu.prepareForDeletion();
        adminMenuRepository.delete(deleteMenu);

         return deleteMenu.getId();
    }
}
