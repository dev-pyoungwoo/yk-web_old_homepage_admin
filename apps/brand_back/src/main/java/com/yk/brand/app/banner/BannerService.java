package com.yk.brand.app.banner;

import com.yk.brand.app.banner.repository.BannerRepository;
import com.yk.brand.common.service.file.FileSaveDTO;
import com.yk.brand.common.service.file.FileService;
import com.yk.brand.common.utils.sort.SortingUtils;
import com.yk.brand.entity.Banner;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.exception.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class BannerService {

    private final BannerRepository bannerRepository;
    private final FileService fileService;

    /**
     * 배너 등록
     * @param banner          배너 객체
     * @param thumbnail       PC 이미지
     * @param thumbnailMobile MOBILE 이미지
     * @return 저장된 배너 객체
     */
    public Banner createBanner(Banner banner, MultipartFile thumbnail, MultipartFile thumbnailMobile) {
        // 파일이 있는경우 저장
        handleThumbnails(thumbnail, thumbnailMobile, banner);
        // 센터 유형
        CenterInformation center = banner.getCenter();
        // 등록 순번 : 입력값이 없는 경우, max + 1 값 설정
        int targetOrder = resolveTargetOrder(banner.getOrderNumber(), center);
        banner.setOrderNumber(targetOrder);
        // 입력 순서 이후 다른 데이터의 순번 수정
        bannerRepository.moveOrdersUp(targetOrder, center);

        return bannerRepository.save(banner);
    }

    /**
     * 배너 수정
     * @param id              배너 PK
     * @param updateBanner    수정 정보
     * @param thumbnail       PC IMAGE
     * @param thumbnailMobile MOBILE IMAGE
     * @return 수정된 객체
     */
    public Banner updateBanner(Long id, Banner updateBanner, MultipartFile thumbnail, MultipartFile thumbnailMobile) {
        // 기존 정보
        Banner banner = findBannerById(id);
        // 파일이 있는경우 저장
        handleThumbnails(thumbnail, thumbnailMobile, banner);
        // 순서 정보가 없는 경우 센터 내 max+1 값 지정
        updateBanner.setOrderNumber(resolveTargetOrder(updateBanner.getOrderNumber(), updateBanner.getCenter()));
        // 센터 변경 || 순서 변경 처리
        processOrderChange(banner, updateBanner, id);
        // 정보 업데이트(더티 체킹)
        banner.toUpdateEntity(updateBanner); // 업데이트 로직 수행

        return bannerRepository.save(banner);
    }

    /**
     * 센터 변경 || 순서 변경 처리
     * @param existingBanner 현재 데이터
     * @param updateBanner   수정 데이터
     * @param id             데이터 PK
     */
    private void processOrderChange(Banner existingBanner, Banner updateBanner, Long id) {
        CenterInformation center = existingBanner.getCenter(); // 센터 정보
        int currentOrder = existingBanner.getOrderNumber(); // 현재 순번
        int targetOrder = updateBanner.getOrderNumber(); // 변경 순번

        // 변경하고자 하는 순번이 현재 순번보다 작으면 랭크가 높음 = true
        boolean isRankUp = targetOrder < currentOrder;

        List<Banner> bannerList = isRankUp
                ? bannerRepository.findByOrderNumberBetweenAndCenter(targetOrder, currentOrder, center)
                : bannerRepository.findByOrderNumberBetweenAndCenter(currentOrder, targetOrder, center);

        if (isRankUp) {
            SortingUtils.rankUp(bannerList, targetOrder, id);
        } else {
            SortingUtils.rankDown(bannerList, targetOrder, id);
        }
    }

    /**
     * 배너 데이터 일괄 삭제
     * @param bannerIds PK []
     */
    public void deletePopupList(List<Long> bannerIds) {
        // 일괄 삭제 (in 절)
        bannerRepository.deleteByIdIn(bannerIds);
    }

    /**
     * 배너 데이터 조회
     * @param id 객체
     * @return 조회 객체
     */
    private Banner findBannerById(Long id) {
        return bannerRepository.findById(id).orElseThrow(EntityNotFoundException::new);
    }

    /**
     * 이미지 저장
     * @param thumbnail       pc 이미지
     * @param thumbnailMobile pc 이미지
     * @param banner          pk 값을 부여할 객체
     */
    private void handleThumbnails(MultipartFile thumbnail, MultipartFile thumbnailMobile, Banner banner) {
        FileSaveDTO pc = FileSaveDTO.builder().file(thumbnail).isMobile(false).build();
        FileSaveDTO mobile = FileSaveDTO.builder().file(thumbnailMobile).isMobile(true).build();
        List<FileSaveDTO> saveFileList = new ArrayList<>();
        if (thumbnail != null) saveFileList.add(pc);
        if (thumbnailMobile != null) saveFileList.add(mobile);

        if (saveFileList.isEmpty()) return;
        banner.setThumbnail(fileService.upload(saveFileList));
    }

    /**
     * 순서 변경 :: 센터 변경 처리
     * @param updateBanner 업데이트 객체
     * @param banner       기존 객체
     * @param currentOrder 기존 순서
     * @param targetOrder  변경하고자 하는 순서
     */
    private void handleCenterChange(Banner banner, Banner updateBanner, int currentOrder, int targetOrder) {
        // 투입되는 센터에 타겟 순서부터 모든 순번 +1
        bannerRepository.moveOrdersUp(targetOrder, updateBanner.getCenter());
        // 기존 센터에 배치되어있던 순번 이후로 모든 순번 -1
        bannerRepository.moveOrdersDown(currentOrder, banner.getCenter());
    }

    /**
     * 순서 변경 :: 동일한 센터 내에서
     * @param currentOrder 현재 순서
     * @param targetOrder  변경하고자 하는 순서
     * @param center   센터 유형
     */
    private void handleOrderChange(int currentOrder, int targetOrder, CenterInformation center) {
        // 순서가 변경되었을 때 실행
        if (currentOrder > targetOrder) {
            // 앞 순서로 이동
            bannerRepository.moveOrdersUp(currentOrder, targetOrder, center);
        } else {
            // 뒷 순서로 이동
            bannerRepository.moveOrdersDown(targetOrder, currentOrder, center);
        }
    }

    /**
     * 이동하려는 순서(targetOrder)가 0일 경우, 센터의 최대 orderNumber 값을 기반으로 순서를 계산
     * @param targetOrder 이동하려는 순서(targetOrder)
     * @param center      센터 유형
     * @return 계산된 targetOrder 값
     */
    private int resolveTargetOrder(int targetOrder, CenterInformation center) {
        if (targetOrder == 0 && center != null) {
            int maxOrderNumber = bannerRepository.findMaxOrderNumber(center);
            return maxOrderNumber == 1 ? maxOrderNumber : maxOrderNumber + 1;
        }
        else if (targetOrder == 0) {
            int maxOrderNumber = bannerRepository.findMaxOrderNumber();
            return maxOrderNumber == 1 ? maxOrderNumber : maxOrderNumber + 1;
        }
        return targetOrder;
    }
}
