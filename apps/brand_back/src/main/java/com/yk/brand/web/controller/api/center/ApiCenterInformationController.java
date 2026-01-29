package com.yk.brand.web.controller.api.center;

import com.yk.brand.app.banner.enums.BannerType;
import com.yk.brand.app.banner.repository.BannerRepository;
import com.yk.brand.app.center_information.repository.CenterInformationRepository;
import com.yk.brand.app.menu.repository.UserMenuRepository;
import com.yk.brand.app.popup.repository.PopupRepository;
import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.entity.Banner;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Popup;
import com.yk.brand.entity.mapping.UserMenu;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.web.controller.api.center.dto.*;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.File;
import java.util.*;
import java.util.stream.Collectors;

@Transactional
@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/center")
@Tag(name = "센터")
public class ApiCenterInformationController {

    private final CenterInformationRepository centerInformationRepository;
    private final UserMenuRepository userMenuRepository;
    private final BannerRepository bannerRepository;
    private final PopupRepository popupRepository;

    @GetMapping
    @Operation(summary = "센터 조회", description = "센터를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "센터 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<?> selectCenter() {

        // return Object
        HashMap<String, Object> result = new HashMap<String, Object>();
        // 전체 데이터
        List<CenterInformation> allData = centerInformationRepository.findFetchAllBy();

        // 1. 센터 전체 정보
        List<ApiCenterInformationResponseDTO> centerResponseDTOList = allData.stream()
                .filter(center -> center.getStatus().equals(UseStatus.ENABLED))
                .map(ApiCenterInformationResponseDTO::toDTO).toList();

        // 2. 배너 정보
        List<Banner> bannerList = bannerRepository.findFetchAllByStatusAndBannerType(UseStatus.ENABLED, BannerType.BOARD);
        Map<Long, FileGroup> centerIdToBannerImagePathMap = bannerList.stream()
                .filter(banner -> banner.getCenter() != null) // center != null 아닌 경우만 처리
                .collect(Collectors.toMap(
                        banner -> banner.getCenter().getId(), // 센터 ID를 키로 사용
                        Banner::getThumbnail, // bannerImagePath 를 값으로 사용
                        (existing, replacement) -> existing // 중복 키가 있을 경우 첫 번째 값 유지
                ));

        // 2-2 배너 이미지 경로 추가
        centerResponseDTOList.forEach(centerDTO -> {
            FileGroup fileGroup = centerIdToBannerImagePathMap.get(centerDTO.getId());
            if (fileGroup != null) {
                String bannerImagePath = fileGroup.getFiles().getLast().getPath();
                if (bannerImagePath != null) {
                    centerDTO.setBannerImagePath(bannerImagePath);
                }
            }
        });

        // last. set
        result.put("center", centerResponseDTOList);

        return ResponseDTO.builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    /**
     * @return CENTER LIST + 상세 DETAIL (SNS / BANNER / POPUP / MENU)
     */
    @GetMapping("/info")
    @Operation(summary = "센터 조회", description = "센터를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "센터 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<?> selectCenterInfo() {

        // return Object
        HashMap<String, Object> result = new HashMap<String, Object>();
        /* 데이터 조회 - DB */
        // 1. 센터
        List<CenterInformation> allData = centerInformationRepository.findFetchAllBy().stream()
                .filter(center -> center.getStatus().equals(UseStatus.ENABLED)).toList();
        // 2. 배너
        List<Banner> bannerList = bannerRepository.findAllBy().stream()
                .filter(banner -> banner.getStatus().equals(UseStatus.ENABLED)).toList();
        // 3. 팝업
        List<Popup> popupList = popupRepository.findFetchAllBy().stream()
                .filter(popup -> popup.getStatus().equals(UseStatus.ENABLED)).toList();
        // 4. 메뉴
        List<UserMenu> menuList = userMenuRepository.findFetchAllBy().stream()
                .filter(menu ->
                        menu.getStatus().equals(UseStatus.ENABLED)
                        && !Objects.isNull(menu.getCenter())
                ).toList();

        /* 데이터 가공 */
        // 1. 센터 전체 정보
        List<ApiCenterInformationResponseDTO> centerResponseDTOList = allData.stream()
                .filter(center -> center.getStatus().equals(UseStatus.ENABLED))
                .map(ApiCenterInformationResponseDTO::toDTO).toList();

        // 2. 게시판용 센터별 배너 이미지 찾기
        Map<Long, FileGroup> centerIdToBannerImagePathMap = bannerList.stream()
                .filter(banner -> banner.getBannerType().equals(BannerType.BOARD)
                        && banner.getCenter() != null
                        && banner.getThumbnail() != null
                )
                .collect(Collectors.toMap(
                        banner -> banner.getCenter().getId(), // 센터 ID를 키로 사용
                        Banner::getThumbnail, // bannerImagePath 를 값으로 사용
                        (existing, replacement) -> existing // 중복 키가 있을 경우 첫 번째 값 유지
                ));

        // TODO 배너가 하단배너로만 쓰이는건지 체크 필수
        // 3. 센터별 배너(하단배너?) 정보
        Map<Long, List<ApiCenterBannerResponseDTO>> centerBanners = allData.stream()
                .collect(Collectors.toMap(
                        CenterInformation::getId,
                        center -> bannerList.stream()
                                .filter(banner -> Objects.isNull(banner.getCenter()) || Objects.equals(banner.getCenter().getId(), center.getId())
                                        && banner.getBannerType().equals(BannerType.FOOTER_STRIP)
                                ).map(ApiCenterBannerResponseDTO::entityToDto)
                                .filter(Objects::nonNull).toList()
                ));

        // 4. SNS 정보
        Map<Long, List<ApiSnsResponseDTO>> centerSns = allData.stream()
                .filter(center -> center.getSnsList() != null)
                .collect(Collectors.toMap(
                        CenterInformation::getId,
                        center -> center.getSnsList().stream().map(ApiSnsResponseDTO::toDTO)
                                .filter(Objects::nonNull).toList()
                ));

        // 5. 팝업 정보
        Map<Long, List<ApiCenterPopupResponseDTO>> centerPopup = allData.stream()
                .collect(Collectors.toMap(
                        CenterInformation::getId,
                        center -> popupList.stream()
                                .filter(popup ->  Objects.isNull(popup.getCenter()) || Objects.equals(popup.getCenter().getId(), center.getId()))
                                .map(ApiCenterPopupResponseDTO::entityToDto)
                                .filter(Objects::nonNull).toList()
                ));

        // 6. 메뉴 정보
        Map<Long, List<ApiCenterClientMenuResponseDTO>> centerMenu = allData.stream()
                .collect(Collectors.toMap(
                        CenterInformation::getId,
                        center -> menuList.stream()
                                .filter(menu -> Objects.equals(menu.getCenter().getId(), center.getId())
                                        && menu.getParent() == null
                                )
                                .map(ApiCenterClientMenuResponseDTO::entityToDto)
                                .sorted(Comparator.comparing(ApiCenterClientMenuResponseDTO::getOrderNumber))
                                .toList()
                ));

        // 배너 이미지 경로 추가
        centerResponseDTOList.forEach(centerDTO -> {
            // (게시판) 배너 이미지 추가
            FileGroup fileGroup = centerIdToBannerImagePathMap.get(centerDTO.getId());
            if (fileGroup != null) {
                String bannerImagePath = fileGroup.getFiles().getLast().getPath();
                if (bannerImagePath != null) {
                    centerDTO.setBannerImagePath(bannerImagePath);
                }
            }

            Long id = centerDTO.getId();

            CenterDetailContext details = new CenterDetailContext(
                    centerBanners.get(id), // banner
                    centerPopup.get(id),  // popup
                    centerSns.get(id), // sns
                    centerMenu.get(id)   // menu
            );


            /* Center Detail 데이터 영역 */
            centerDTO.setDetails(details);
        });

        // last. set
        result.put("center", centerResponseDTOList);

        return ResponseDTO.builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

}
