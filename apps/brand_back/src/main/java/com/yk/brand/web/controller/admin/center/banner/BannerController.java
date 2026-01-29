package com.yk.brand.web.controller.admin.center.banner;

import com.yk.brand.app.banner.BannerService;
import com.yk.brand.app.banner.repository.BannerRepository;
import com.yk.brand.app.center_information.CenterInformationService;
import com.yk.brand.common.service.file.FileResponseDTO;
import com.yk.brand.common.service.file.FileService;
import com.yk.brand.common.service.file.repository.FileGroupRepository;
import com.yk.brand.entity.Banner;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.admin.center.banner.dto.BannerResponseDTO;
import com.yk.brand.web.controller.admin.center.banner.dto.BannerSaveDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/center/banner")
@Tag(name = "센터 > 배너")
public class BannerController {

    private final BannerRepository bannerRepository;
    private final FileGroupRepository fileGroupRepository;
    private final FileService fileService;
    private final BannerService bannerService;
    private final CenterInformationService centerInformationService;

    /**
     * @return // 배너 이미지 전체
     */
    @GetMapping
    @Operation(summary = "배너 이미지 조회", description = "배너 이미지를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "팝업 배너 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<List<BannerResponseDTO>> selectBanners() {

        List<Banner> bannerList = bannerRepository.findFetchAllBy();
        List<BannerResponseDTO> result = bannerList.stream().map(BannerResponseDTO::toDTO).toList();

        return ResponseDTO.<List<BannerResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    /**
     * @param orderNumber   // 순서
     * @param centerSeq     // 센터
     * @return              // 센터 내 해당 순서 데이터 return || null
     */
    @GetMapping("/{orderNumber}/{centerSeq}")
    @Operation(summary = "배너 순서 확인", description = "배너 순서를 확인 합니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "팝업 배너 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BannerResponseDTO> selectBannersByOrderNumber(
            @PathVariable("orderNumber") int orderNumber,
            @PathVariable("centerSeq") Long centerSeq
    ) {
        List<Banner> banner;
        if (centerSeq > 0) {
            CenterInformation center = centerInformationService.findCenterById(centerSeq);
            banner = bannerRepository.findByOrderNumberAndCenter(orderNumber, center);
        }else {
            banner = bannerRepository.findByOrderNumberAndCenterIsNull(orderNumber);
        }
        BannerResponseDTO result = Optional.ofNullable(banner)
                .filter(list -> !list.isEmpty())
                .map(list -> BannerResponseDTO.toDTO(list.getFirst()))
                .orElse(null);

        return ResponseDTO.<BannerResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    @GetMapping("/{id}")
    @Operation(summary = "배너 이미지 단건 조회", description = "배너 이미지를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "팝업 배너 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BannerResponseDTO> selectBanners(
            @PathVariable("id") Long id
    ) {
        Banner banner = findBannerById(id);
        BannerResponseDTO response = BannerResponseDTO.toDTO(banner);

        // 파일 호출
        if (banner.getThumbnail() != null) {
            List<FileResponseDTO> imgList = fileService.selectFileList(banner.getThumbnail().getId());

            // PC 이미지
            List<FileResponseDTO> mobileThumbnails = imgList.stream()
                    .filter(FileResponseDTO::isMobile)
                    .toList();

            // 모바일 이미지
            List<FileResponseDTO> pcThumbnails = imgList.stream()
                    .filter(img -> !img.isMobile())
                    .toList();

            // 각각의 리스트 설정
            response.setThumbnailMobile(mobileThumbnails);
            response.setThumbnail(pcThumbnails);

        }

        return ResponseDTO.<BannerResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(response)
                .build();
    }

    /**
     * 배너 등록
     *
     * @param bannerSaveDTO 객체
     * @param pcImg         pc image
     * @param moImg         mobile image
     * @return 저장된 객체
     */
    @PostMapping
    @Operation(summary = "배너 등록", description = "배너를 등록합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "배너 등록 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BannerResponseDTO> insertBanner(
            @Valid @RequestPart(value = "dto", required = false) BannerSaveDTO bannerSaveDTO,
            @RequestPart(value = "pcImg", required = false) MultipartFile pcImg,
            @RequestPart(value = "moImg", required = false) MultipartFile moImg
    ) {
        CenterInformation center = bannerSaveDTO.getCenterSeq() > 0 ?
                centerInformationService.findCenterById(bannerSaveDTO.getCenterSeq())
                : null;
        Banner insertBanner = bannerSaveDTO.toEntity();
        insertBanner.setCenter(center);

        Banner newBanner = bannerService.createBanner(insertBanner, pcImg, moImg);
        BannerResponseDTO response = Optional.ofNullable(newBanner)
                .map(BannerResponseDTO::toDTO)
                .orElse(null);

        return ResponseDTO.<BannerResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(response)
                .build();
    }

    /**
     * 배너 수정
     *
     * @param id            PK
     * @param bannerSaveDTO 수정 정보
     * @param pcImg         PC 이미지
     * @param moImg         Mobile 이미지
     * @return 저장 객체
     */
    @PatchMapping("/{id}")
    @Operation(summary = "배너 수정", description = "배너를 수정합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "배너 수정 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BannerResponseDTO> updateBanner(
            @PathVariable("id") Long id,
            @Valid @RequestPart(value = "dto", required = false) BannerSaveDTO bannerSaveDTO,
            @RequestPart(value = "pcImg", required = false) MultipartFile pcImg,
            @RequestPart(value = "moImg", required = false) MultipartFile moImg
    ) {
        Banner saveBanner = bannerService.updateBanner(id, bannerSaveDTO.toEntity(), pcImg, moImg);
        BannerResponseDTO response = Optional.ofNullable(saveBanner)
                .map(banner -> {
                    banner.setCenter(null);
                    return BannerResponseDTO.toDTO(banner);
                })
                .orElse(null);

        return ResponseDTO.<BannerResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(response)
                .build();
    }

    /**
     * 배너 삭제
     *
     * @param bannerIds 삭제 할 배너 id 리스트
     */
    @DeleteMapping
    @Operation(summary = "배너 일괄 삭제", description = "배너를 일괄 삭제합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "배너 삭제 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<String> deleteBanners(
            @RequestBody List<Long> bannerIds
    ) {
        bannerService.deletePopupList(bannerIds);

        return ResponseDTO.<String>builder()
                .code(HttpStatus.NO_CONTENT.value()) // 204
                .message("Success")
                .data("게시글이 삭제되었습니다.")
                .build();
    }

    ;


    /**
     * @param id 조회할 데이터의 pk 값
     * @return 조회 한 데이터 return || error 발생
     */
    private Banner findBannerById(Long id) {
        return bannerRepository.findFetchById(id).orElseThrow(EntityNotFoundException::new);
    }

}
