package com.yk.brand.app.branch_information;

import com.yk.brand.app.branch_information.repository.BranchInformationRepository;
import com.yk.brand.common.service.file.FileSaveDTO;
import com.yk.brand.common.service.file.FileService;
import com.yk.brand.common.utils.sort.SortingUtils;
import com.yk.brand.entity.BranchInformation;
import com.yk.brand.exception.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

import static java.util.stream.IntStream.rangeClosed;

@Service
@RequiredArgsConstructor
@Transactional
public class BranchInformationService {

    private final BranchInformationRepository branchInformationRepository;
    private final FileService fileService;

    /**
     * 분사무소 정보 수정
     * @param id                      :: BRANCH SEQ
     * @param UpdateBranchInformation :: UPDATE DATA
     */
    public BranchInformation update(Long id, BranchInformation UpdateBranchInformation, MultipartFile branchImg, List<MultipartFile> introImg, Long groupId, List<Long> imgIds) {

        // 분사무소 VALIDATION
        BranchInformation branchInformation = findBranchInformation(id);

        // 1. 순서변경
        int currentOrder = branchInformation.getOrderNumber();
        int targetOrder = UpdateBranchInformation.getOrderNumber();

        // 순서 변경 시 실행
        if (currentOrder != targetOrder && targetOrder > 0) {
            if (currentOrder > targetOrder) branchInformationRepository.moveOrdersUp(currentOrder, targetOrder);
            if (currentOrder < targetOrder) branchInformationRepository.moveOrdersDown(currentOrder, targetOrder);
        }

        // 2. 이미지 변경
        if (groupId != null && groupId != 0) {
            handleBranchImages(branchImg, introImg, branchInformation, groupId, imgIds);
        }else {
            handleBranchImages(branchImg, introImg, branchInformation);
        }

        // 3. 업데이트
        branchInformation.toUpdateEntity(UpdateBranchInformation);
        return branchInformation;
    }

    /**
     * 분사무소 삭제
     * @param ids   :: BRANCH SEQ LIST
     */
    public void deleteBranch(List<Long> ids) {

        // 1. 삭제 처리
        branchInformationRepository.deleteAllByIdIn(ids);

        // 2. 삭제 후 정렬된 데이터만 가져오기
        List<BranchInformation> sortBranch = branchInformationRepository.findAllByOrderByOrderNumber();

        // 3. 노출 순서 재정렬
        rangeClosed(1, sortBranch.size())
                .forEach(i -> sortBranch.get(i - 1).setOrderNumber(i));

    }

    /**
     * 분사무소 단일 삭제
     * @param id    : branch seq
     */
    public void deleteBranchSingle(Long id) {

        BranchInformation branchInformation = findBranchInformation(id);
        // 1. 삭제
        branchInformationRepository.delete(branchInformation);

        // 2. 정렬
        branchInformationRepository.resetOrderValues(branchInformation.getOrderNumber());
    }

    /**
     * 분사무소 등록
     * @param branchInformation :: INSERT DATA
     */
    public BranchInformation create(BranchInformation branchInformation, MultipartFile branchImg, List<MultipartFile> introImg) {
        // 1. 순서 지정
        int order = resolveTargetOrder(branchInformation.getOrderNumber());
        branchInformation.setOrderNumber(order);

        // 2. 이미지 저장
        handleBranchImages(branchImg, introImg, branchInformation);

        // 3. 저장
        BranchInformation branch = branchInformationRepository.save(branchInformation);

        // 4. 순서 변경
        List<BranchInformation> sortData = branchInformationRepository.findGreaterThanOrderNumber(order);
        updateBranchOrder(sortData, order, branch.getId(), true);

        return branch;
    }

    /**
     * 노출 순서 계산
     * @param targetOrder   이동하고자 하는 순서
     * @return              계산된 targetOrder 값
     */
    private int resolveTargetOrder(int targetOrder) {
        if (targetOrder == 0) {
            int maxOrderNumber = branchInformationRepository.findMaxOrderNumber();
            return maxOrderNumber == 1 ? maxOrderNumber : maxOrderNumber + 1;
        }
        return targetOrder;
    }

    /**
     * 순서 변경 ( 더티체킹 )
     * @param branchList  :: 순서 변경을 진행할 리스트
     * @param targetOrder :: 이동하고자 하는 순번
     * @param id          :: 이동 타겟 seq
     * @param isRankUp    :: ++ / -- 여부
     */
    private void updateBranchOrder(List<BranchInformation> branchList, int targetOrder, Long id, boolean isRankUp) {
        if (isRankUp) {
            SortingUtils.rankUp(branchList, targetOrder, id);
        } else {
            SortingUtils.rankDown(branchList, targetOrder, id);
        }
    }

    /**
     * 분사무소 약도 이미지, 소개 이미지 저장
     * @param mapImg   :: 약도 이미지
     * @param introImg :: 소개 이미지(리스트)
     * @param branch   :: 분사무소
     */
    private void handleBranchImages(MultipartFile mapImg, List<MultipartFile> introImg, BranchInformation branch) {
        if(mapImg != null) {
            FileSaveDTO mapImage = FileSaveDTO.builder().file(mapImg).build();
            branch.setLocationMapImage(fileService.upload(mapImage));
        }
        if(introImg != null && !introImg.isEmpty()) {
            List<FileSaveDTO> introImages = introImg.stream().map(file -> FileSaveDTO.builder().file(file).build()).toList();
            branch.setBranchIntroImage(fileService.upload(introImages));
        }
    }

    /**
     * 분사무소 약도 이미지, 소개 이미지 저장
     * @param mapImg   :: 약도 이미지
     * @param introImg :: 소개 이미지(리스트)
     * @param branch   :: 분사무소
     * @param groupId  :: 분사무소 소개 이미지 group id
     * @param imgIds   :: 분사무소 소개 이미지 id list
     */
    private void handleBranchImages(MultipartFile mapImg, List<MultipartFile> introImg, BranchInformation branch, Long groupId, List<Long> imgIds) {
        // 1. 분사무소 소개 이미지 업데이트 (imgIds 배열에 존재하지 않는 id는 삭제)
        if(imgIds != null && !imgIds.isEmpty()) {
            fileService.deleteByIdIn(groupId, imgIds);
        }

        // 2. 오시는 길 약도 새 이미지 업로드
        if(mapImg != null) {
            FileSaveDTO mapImage = FileSaveDTO.builder().file(mapImg).build();
            branch.setLocationMapImage(fileService.upload(mapImage));
        }
        // 3. 분사무소 소개 이미지 추가 업로드
        if(introImg != null && !introImg.isEmpty()) {
            List<FileSaveDTO> introImages = introImg.stream().map(file -> FileSaveDTO.builder().file(file).build()).toList();
            branch.setBranchIntroImage(fileService.upload(introImages, groupId));
        }
    }

    /**
     * 분사무소 정보 조회
     * @param id    :: SEQ
     */
    public BranchInformation findBranchInformation(Long id) {
        return branchInformationRepository.findById(id).orElseThrow(EntityNotFoundException::new);
    }
}
