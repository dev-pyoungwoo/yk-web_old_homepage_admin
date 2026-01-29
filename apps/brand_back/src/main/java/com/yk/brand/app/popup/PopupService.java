package com.yk.brand.app.popup;

import com.yk.brand.app.popup.repository.PopupRepository;
import com.yk.brand.common.utils.sort.SortingUtils;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Popup;
import com.yk.brand.exception.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class PopupService {

    private final PopupRepository popupRepository;

    /**
     * 데이터 일괄 삭제(논리 삭제) & 노출 순서 정렬
     * @param popupIds Target PK 목록
     */
    public void deletePopup(List<Long> popupIds) {
        // 1. 삭제처리
        popupRepository.deleteByIdIn(popupIds);
    }

    /**
     * 데이터 단일 삭제(논리 삭제) & 노출 순서 정렬
     * @param id Target PK
     */
    public void deletePopupSingle(Long id) {
        Popup popup = findPopupById(id);
        // 1. 삭제
        popupRepository.delete(popup);
        // 2. 정렬
        popupRepository.moveOrdersDown(popup.getOrderNumber(), popup.getCenter());
    }

    /**
     * 팝업 배너 등록
     * @param popup 등록 객체
     * @return      저장 객체
     */
    public Popup createPopup(Popup popup) {
        // 센터 유형
        CenterInformation center = popup.getCenter();
        // 등록 순번 : 입력값이 없는 경우, max + 1 값 설정
        int targetOrder = resolveTargetOrder(popup.getOrderNumber(), center);
        popup.setOrderNumber(targetOrder);
        // 입력 순서 이후 다른 데이터의 순번 수정
        popupRepository.moveOrdersUp(targetOrder, center);

        return popupRepository.save(popup);
    }

    /**
     * 팝업 정보 업데이트
     * @param id            PK
     * @param updatePopup   업데이트 정보
     * @return              저장 객체
     */
    public Popup updatePopup(Long id, Popup updatePopup) {
        // 기존 정보
        Popup existingPopup = findPopupById(id);
        // 순서 정보가 없는 경우 센터 내 max+1 값 지정
        updatePopup.setOrderNumber(resolveTargetOrder(updatePopup.getOrderNumber(), updatePopup.getCenter()));
        // 센터 변경 || 순서 변경 처리
        processOrderChange(existingPopup, updatePopup, id);
        // 정보 업데이트(더티 체킹)
        existingPopup.toUpdateEntity(updatePopup);

        return popupRepository.save(existingPopup);
    }

    /**
     * 순서 변경 처리
     * @param existingPopup 현재 데이터
     * @param updatePopup   수정 데이터
     * @param id            타겟 PK 정보
     */
    private void processOrderChange(Popup existingPopup, Popup updatePopup, Long id) {
        CenterInformation center = existingPopup.getCenter(); // 센터 정보
        int currentOrder = existingPopup.getOrderNumber(); // 현재 순번
        int targetOrder = updatePopup.getOrderNumber(); // 변경 순번

        // 변경하고자 하는 순번이 현재 순번보다 작으면 랭크가 높음 = true
        boolean isRankUp = targetOrder < currentOrder;

        List<Popup> popupList = isRankUp
                ? popupRepository.findByOrderNumberBetweenAndCenter(targetOrder, currentOrder, center)
                : popupRepository.findByOrderNumberBetweenAndCenter(currentOrder, targetOrder, center);

        if (isRankUp) {
            SortingUtils.rankUp(popupList, targetOrder, id);
        }else {
            SortingUtils.rankDown(popupList, targetOrder, id);
        }

    }

    /**
     * 이동하려는 순서(targetOrder)가 0일 경우, 센터의 최대 orderNumber 값을 기반으로 순서를 계산
     * @param targetOrder   기존 targetOrder 값
     * @param center        센터 seq
     * @return              계산된 targetOrder 값
     */
    private int resolveTargetOrder(int targetOrder, CenterInformation center) {
        if (targetOrder == 0 && center != null) {
            int maxOrderNumber = popupRepository.findMaxOrderNumber(center);
            return maxOrderNumber == 1 ? maxOrderNumber : maxOrderNumber + 1;
        }
        else if (targetOrder == 0) {
            int maxOrderNumber = popupRepository.findMaxOrderNumber();
            return maxOrderNumber == 1 ? maxOrderNumber : maxOrderNumber + 1;
        }
        return targetOrder;
    }

    /**
     * id(PK) 값으로 데이터 조회
     * @param id    Target PK
     * @return      조회된 객체
     */
    private Popup findPopupById(Long id) {
        return popupRepository.findFetchById(id).orElseThrow(EntityNotFoundException::new);
    }

}
