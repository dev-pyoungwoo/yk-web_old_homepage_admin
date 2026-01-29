package com.yk.brand.app.menu;

import com.yk.brand.app.center_information.CenterInformationService;
import com.yk.brand.app.menu.repository.UserMenuRepository;
import com.yk.brand.common.utils.sort.SortingUtils;
import com.yk.brand.entity.mapping.UserMenu;
import com.yk.brand.exception.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class UserMenuService {

    private final UserMenuRepository userMenuRepository;
    private final CenterInformationService centerInformationService;
    private final MenuService menuService;

    /**
     * 사용자 메뉴 등록
     * @param userMenu :: 사용자 메뉴 정보 - 키워드 포함
     * @param centerId :: 센터 seq
     * @param menuId   :: super 메뉴 seq
     * @param parentId :: 부모 메뉴 seq
     */
    public UserMenu create(UserMenu userMenu, Long centerId, Long menuId, Long parentId) {
        // 1. VALIDATION - 센터
        if (isPositive(centerId)) {
            Optional.ofNullable(centerInformationService.findCenterById(centerId))
                .ifPresent(userMenu::setCenter);
        }
        // 1-2 메뉴(super)
        if (isPositive(menuId)) {
            Optional.ofNullable(menuService.validationMenu(menuId))
                    .ifPresent(userMenu::setMenu);
        }
        // 1-3 부모(parent)
        if (isPositive(parentId)) {
            Optional.ofNullable(findParentUserMenuById(parentId))
                    .ifPresent(userMenu::setParent);
        }

        // 2. new menu save
        int initialOrderNumber = userMenu.getOrderNumber();
        int order = resolveTargetOrder(userMenu.getOrderNumber(), centerId, parentId);
        userMenu.setOrderNumber(order);
        UserMenu result = userMenuRepository.save(userMenu);

        // 3. 순서정렬
        if (initialOrderNumber > 0) {
            List<UserMenu> menus = (parentId > 0) ?
                    userMenuRepository.findAllByCenterIdAndParentIdAndOrderNumberGreaterThanEqual(
                            centerId, parentId, order
                    ) :
                    userMenuRepository.findAllByCenterIdAndParentIsNullAndOrderNumberGreaterThanEqual(
                            centerId, order
                    );

            // 순서 밀기
            processOrderChange(order, true, menus, result.getId());
        }

        return result;
    }

    /* Long 타입 null / 0L 체크 */
    public boolean isPositive(Long v) { return v != null && v > 0L; }

    /**
     * 사용자 메뉴 업데이트
     * @param userMenu  :: 업데이트 객체
     * @param menuId    :: menu seq (target)
     * @param parentId  :: parentId (순서 정렬기준점)
     */
    public UserMenu update(UserMenu userMenu, Long menuId, Long parentId) {

        // 1. 메뉴 검증
        UserMenu currentMenu = findUserMenuById(menuId);

        // 2. 순서 변경
        if (currentMenu.getOrderNumber() != userMenu.getOrderNumber()) {
            boolean isRankUp = userMenu.getOrderNumber() > currentMenu.getOrderNumber();
            List<UserMenu> menus = currentMenu.getParent() == null ?
                    userMenuRepository.findAllByCenterIdAndParentIsNullAndOrderNumberGreaterThanEqual(
                            currentMenu.getCenter().getId(), userMenu.getOrderNumber()
                    ) :
                    userMenuRepository.findAllByCenterIdAndParentIdAndOrderNumberGreaterThanEqual(
                            currentMenu.getCenter().getId(), parentId, userMenu.getOrderNumber()
                    );

            processOrderChange(userMenu.getOrderNumber(), isRankUp, menus, menuId);
        }

        // 3. 메뉴 저장
        return currentMenu.toUpdateEntity(userMenu);
    }

    /**
     * 메뉴 일괄 삭제
     * @param ids :: seq []
     */
    public void bulkDeleteMenus(List<Long> ids) {
        userMenuRepository.deleteByIdIn(ids);
    }

    /**
     * 부모 사용자 메뉴 검증
     * @param parentId :: 찾고자하는 seq
     */
    private UserMenu findParentUserMenuById(Long parentId) {
        return (parentId == 0)
                ? null
                : findUserMenuById(parentId);
    }

    /**
     * 메뉴 검증
     * @param menuId :: 찾고자하는 seq
     */
    private UserMenu findUserMenuById(Long menuId) {
        return userMenuRepository.findById(menuId)
                .orElseThrow(EntityNotFoundException::new);
    }

    /**
     * 노출 순서 계산
     * @param orderNumber :: 배치 하고자 하는 순서
     * @param centerId    :: 센터 seq
     * @param parentId    :: 센터 seq
     */
    private int resolveTargetOrder(int orderNumber, Long centerId, Long parentId) {
        if (orderNumber != 0) {
            return orderNumber;
        }

        int maxOrderNumber = (parentId != 0)
                ? userMenuRepository.findMaxOrderNumByCenterIdAndParentId(centerId, parentId)
                : userMenuRepository.findMaxOrderNumByCenterIdAndParentIsNull(centerId);

        return maxOrderNumber == 1 ? maxOrderNumber : maxOrderNumber + 1;
    }

    private void processOrderChange(int targetOrder, boolean isRankUp, List<UserMenu> menus, Long id) {
        if (isRankUp) {
            SortingUtils.rankUp(menus, targetOrder, id);
        } else {
            SortingUtils.rankDown(menus, targetOrder, id);
        }
    }

}
