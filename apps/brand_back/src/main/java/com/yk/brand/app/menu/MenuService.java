package com.yk.brand.app.menu;

import com.yk.brand.app.center_information.repository.CenterInformationRepository;
import com.yk.brand.app.menu.repository.MenuRepository;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Menu;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.admin.menu.dto.MenuResponseDTO;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class MenuService {

    private final MenuRepository menuRepository;
    private final CenterInformationRepository centerInformationRepository;

    /**
     * 메뉴 삭제
     * @param id :: MENU SEQ
     */
    public void delete(Long id) {
        Menu menu = validationMenu(id);

        // 1. 해당 메뉴 삭제
        menuRepository.deleteById(id);
    }

    /**
     * 순서정렬 및 메뉴 저장
     * @param menu :: 등록 데이터
     */
    public MenuResponseDTO create(Menu menu) {
        // 1. new menu save
        return MenuResponseDTO.entityToDto(menuRepository.save(menu));
    }

    /**
     * 메뉴 업데이트
     * @param id         :: MENU SEQ
     * @param updateMenu :: UPDATE DATA
     */
    public Menu update(Long id, Menu updateMenu) {

        // 1. 검증 : target 검증
        Menu currentMenu = validationMenu(id);
        return currentMenu.toUpdateEntity(updateMenu);
    }

    /**
     * seq 로 메뉴 검증
     * @param id :: 메뉴 seq
     */
    public Menu validationMenu(Long id) {
        return menuRepository.findById(id)
                .orElseThrow(EntityNotFoundException::new);
    }

    /**
     * 메뉴 일괄 삭제
     * @param ids :: seq []
     */
    public void bulkDeleteMenus(List<Long> ids) {
        menuRepository.deleteByIdIn(ids);
    }

    /**
     * 사용자 메뉴 등록을 위한 미등록 메뉴 SELECT
     * @param centerId  센터 SEQ
     */
    public List<Menu> selectUserMenuOptions(Long centerId) {
        CenterInformation center = centerInformationRepository.findById(centerId).orElseThrow(EntityNotFoundException::new);

        return menuRepository.findUnusedMenusByCenter(center);
    }
}
