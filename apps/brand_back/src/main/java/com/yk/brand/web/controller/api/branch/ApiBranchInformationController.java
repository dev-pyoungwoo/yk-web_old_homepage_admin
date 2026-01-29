package com.yk.brand.web.controller.api.branch;

import com.yk.brand.app.branch_information.repository.BranchInformationRepository;
import com.yk.brand.common.service.file.FileResponseDTO;
import com.yk.brand.common.service.file.FileService;
import com.yk.brand.entity.BranchInformation;
import com.yk.brand.enums.RegionCode;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.web.controller.api.branch.dto.ApiBranchInformationResponseDTO;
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

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RequiredArgsConstructor
@RestController
@RequestMapping("/v1/branch")
@Transactional
@Tag(name = "Global > 분사무소")
public class ApiBranchInformationController {

    private final BranchInformationRepository branchInformationRepository;
    private final FileService fileService;

    @GetMapping
    @Operation(summary = "분사무소 조회", description = "분사무소를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "분사무소 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<?> selectBranch() {
        // return Object
        HashMap<String, Object> result = new HashMap<String, Object>();

        // 전체 데이터
        List<BranchInformation> allData = branchInformationRepository.findAll();
        // 1. 분사무소 전체데이터
        List<ApiBranchInformationResponseDTO> branchResponseDTOList = allData.stream()
                        .filter(branch -> branch.getStatus().equals(UseStatus.ENABLED))
                        .map(this::createBranchDTOWithImages)
                        .toList();

        // 2. 지역별 분사무소 전체 정보 Key(RegionCode) : Value(T[])
        Map<RegionCode, List<ApiBranchInformationResponseDTO>> groupedData = branchResponseDTOList.stream()
                        .collect(Collectors.groupingBy(ApiBranchInformationResponseDTO::getRegionCode));

        // last. set
        result.put("Branches", branchResponseDTOList);
        result.put("GroupedData", groupedData);

        return ResponseDTO.builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    /**
     * BRANCH TO DTO WITH IMAGE
     * @param branch :: 분사무소 정보
     */
    private ApiBranchInformationResponseDTO createBranchDTOWithImages(BranchInformation branch) {
        // 1. 기본 DTO 생성
        ApiBranchInformationResponseDTO dto = ApiBranchInformationResponseDTO.toDTO(branch);

        // 2. locationMapImage 설정
        if (branch.getLocationMapImage() != null) {
            List<FileResponseDTO> locationMapImages = fileService.selectFileList(branch.getLocationMapImage().getId());
            if (!locationMapImages.isEmpty()) {
                dto.setLocationMapImage(locationMapImages.get(0).getPath()); // 첫 번째 이미지 경로 설정
            }
        }

        // 3. branchIntroImage 설정
        if (branch.getBranchIntroImage() != null) {
            List<FileResponseDTO> branchIntros = fileService.selectFileList(branch.getBranchIntroImage().getId());
            List<String> pathList = branchIntros.stream()
                    .map(FileResponseDTO::getPath) // 경로만 추출
                    .toList();
            dto.setBranchIntroImage(pathList); // 경로 리스트를 DTO에 설정
        }

        return dto;
    }

}
