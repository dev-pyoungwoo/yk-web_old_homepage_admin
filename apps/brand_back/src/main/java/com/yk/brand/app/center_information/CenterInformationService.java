package com.yk.brand.app.center_information;

import com.yk.brand.app.center_information.repository.CenterInformationRepository;
import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.common.service.file.FileSaveDTO;
import com.yk.brand.common.service.file.FileService;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Sns;
import com.yk.brand.exception.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CenterInformationService {

    private final CenterInformationRepository centerInformationRepository;
    private final CommonCodeRepository commonCodeRepository;
    private final FileService fileService;

    /**
     * Center information UPDATE
     *
     * @param id
     * @param UpdateCenterInformation
     */
    public CenterInformation updateCenter(Long id, CenterInformation UpdateCenterInformation, MultipartFile ciImg) {
        // validation : 업무분야 검증
        if (UpdateCenterInformation.getBusinessCategoryId() != null) findBusinessCodeById(UpdateCenterInformation.getBusinessCategoryId());

        // 1. 데이터 조회
        CenterInformation centerInformation = findCenterById(id);

        // 2. 순서 변경 시 정렬
        int currentOrder = centerInformation.getOrderNumber(); // 현재 순서
        int targetOrder = UpdateCenterInformation.getOrderNumber(); // 이동하고자 하는 순서
        if (currentOrder != targetOrder && targetOrder > 0) {
            if (currentOrder > targetOrder) {
                // 앞 순서로 이동
                centerInformationRepository.moveOrdersUp(currentOrder, targetOrder);
            } else {
                // 뒷 순서로 이동
                centerInformationRepository.moveOrdersDown(currentOrder, targetOrder);
            }
        }

        // 3. CI IMAGE 저장
        handleCiImage(ciImg, UpdateCenterInformation);

        // 4. update
        centerInformation.toUpdateEntity(UpdateCenterInformation);
        return centerInformation;
    }

    /**
     * seq 값으로 center 정보 찾기
     * @param id
     * @return
     */
    public CenterInformation findCenterById(Long id) {
        return centerInformationRepository.findById(id).orElseThrow(EntityNotFoundException::new);
    }

    public void deleteCenter(List<Long> ids) {

        // 1.삭제
        centerInformationRepository.deleteByIdIn(ids);

    }

    /**
     * 데이터 단일 삭제(논리 삭제) & 노출 순서 정렬
     *
     * @param id
     */
    public void deleteCenterSingle(Long id) {
        CenterInformation center = findCenterById(id);
        // 1. 삭제
        centerInformationRepository.delete(center);

        // 2. 정렬
        centerInformationRepository.resetOrderValues(center.getOrderNumber());
    }

    /**
     * 센터 등록
     * @param center    저장하고자 하는 센터 정보
     * @param ciImg     센터 CI IMAGE
     */
    public CenterInformation create(CenterInformation center, MultipartFile ciImg) {
        // validation : 업무분야 검증
        if (center.getBusinessCategoryId() != null)  findBusinessCodeById(center.getBusinessCategoryId());

        // 1. 등록 순번 설정 : 입력값이 없는 경우, max + 1 값 설정
        int targetOrder = resolveTargetOrder(center.getOrderNumber(), center);
        center.setOrderNumber(targetOrder);

        // 2. CI IMAGE 저장
        handleCiImage(ciImg, center);

        return centerInformationRepository.save(center);
    }

    /**
     * SNS ICON 저장
     * @param sns       SNS INFO
     * @param snsIcon   ICON
     */
    public void uploadSnsLogo(Sns sns, MultipartFile snsIcon) {
        if (snsIcon != null) {
            FileSaveDTO iconSaveDTO = FileSaveDTO.builder()
                    .file(snsIcon)
                    .build();
            FileGroup uploadedFileGroup = fileService.upload(iconSaveDTO);
            sns.setLogo(uploadedFileGroup);
        }
    }

    // TODO SNS UPDATE 구현하기

    /**
     * 이동하려는 순서(targetOrder)가 0일 경우, 센터의 최대 orderNumber 값을 기반으로 순서를 계산
     * @param targetOrder   타겟 순번
     * @param center        center 객체
     * @return              최종 순번
     */
    private int resolveTargetOrder(int targetOrder, CenterInformation center) {
        if (targetOrder == 0) {
            int maxOrderNumber = centerInformationRepository.findMaxOrderNumber();
            return maxOrderNumber == 1 ? maxOrderNumber : maxOrderNumber + 1;
        }
        return targetOrder;
    }

    /**
     * 센터 CI IMAGE 저장
     * @param ciImg     CI IMAGE
     * @param center    CENTER
     */
    private void handleCiImage(MultipartFile ciImg, CenterInformation center) {

        FileSaveDTO ci = ciImg != null ? FileSaveDTO.builder().file(ciImg).build() : null;

        if (ci != null) center.setCenterCiImage(fileService.upload(ci));
    }

    public void findBusinessCodeById(Long id) {
        commonCodeRepository.findById(id).orElseThrow(EntityNotFoundException::new);
    }
}
