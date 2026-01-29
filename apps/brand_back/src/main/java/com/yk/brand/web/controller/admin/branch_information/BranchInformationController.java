package com.yk.brand.web.controller.admin.branch_information;

import com.yk.brand.app.branch_information.BranchInformationService;
import com.yk.brand.app.branch_information.repository.BranchInformationRepository;
import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.common.service.file.FileResponseDTO;
import com.yk.brand.common.service.file.FileService;
import com.yk.brand.entity.BranchInformation;
import com.yk.brand.web.controller.admin.branch_information.dto.BranchInformationInsertDTO;
import com.yk.brand.web.controller.admin.branch_information.dto.BranchInformationResponseDTO;
import com.yk.brand.web.controller.admin.branch_information.dto.BranchInformationUpdateDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/branch_information")
@Tag(name = "분사무소")
public class BranchInformationController {

    private final BranchInformationRepository branchInformationRepository;
    private final BranchInformationService branchInformationService;
    private final FileService fileService;

    /**
     * 분사무소 등록
     *
     * @param branchInformationInsertDTO :: INSERT DATA
     * @return BranchInformationResponseDTO
     */
    @PostMapping
    @Operation(summary = "분사무소 등록", description = "분사무소를 등록합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "분사무소 등록 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BranchInformationResponseDTO> insertBranchInformation(
            @Valid @RequestPart(value = "dto", required = false) BranchInformationInsertDTO branchInformationInsertDTO,
            @RequestPart(value = "mapImg", required = false) MultipartFile mapImg,
            @RequestPart(value = "introImg", required = false) List<MultipartFile> introImg
    ) {

        BranchInformation branchInformation = branchInformationInsertDTO.toEntity();
        BranchInformation savedBranch = branchInformationService.create(branchInformation, mapImg, introImg);
        BranchInformationResponseDTO branchInformationResponseDTO = BranchInformationResponseDTO.toDTO(savedBranch);

        return ResponseDTO.<BranchInformationResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(branchInformationResponseDTO)
                .build();

    }

    /**
     * 분사무소 정보 수정
     *
     * @param id                         :: BRANCH SEQ
     * @param branchInformationUpdateDTO :: UPDATE DATA
     */
    @PatchMapping("/{id}")
    @Operation(summary = "분사무소 수정", description = "분사무소 정보를 수정합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "수정 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BranchInformationResponseDTO> updateBranchInformation(
            @PathVariable(value = "id") Long id,
            @Valid @RequestPart(value = "dto", required = false) BranchInformationUpdateDTO branchInformationUpdateDTO,
            @RequestPart(value = "mapImg", required = false) MultipartFile mapImg,
            @RequestPart(value = "introImg", required = false) List<MultipartFile> introImg
    ) {

        BranchInformation branch = branchInformationService.update(
                id,
                branchInformationUpdateDTO.toEntity(),
                mapImg,
                introImg,
                branchInformationUpdateDTO.getIntroImgGroupId(),
                branchInformationUpdateDTO.getIntroImgIds()
        );

        return ResponseDTO.<BranchInformationResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(BranchInformationResponseDTO.toDTO(branch))
                .build();
    }

    /**
     * 분사무소 정보 삭제(논리삭제)
     *
     * @param ids :: BRANCH SEQ LIST
     */
    @DeleteMapping
    @Operation(summary = "분사무소 일괄 삭제", description = "분사무소 정보를 삭제합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "삭제 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<String> deleteBranchInformation(@RequestBody List<Long> ids) {

        branchInformationService.deleteBranch(ids);

        return ResponseDTO.<String>builder()
                .code(HttpStatus.NO_CONTENT.value())
                .message("Success")
                .data("삭제되었습니다.")
                .build();
    }

//    @DeleteMapping("/{id}")
//    @Operation(summary = "분사무소 단일 삭제", description = "분사무소 정보를 삭제합니다")
//    @ApiResponses(value = {
//            @ApiResponse(responseCode = "204", description = "삭제 성공",
//                    useReturnTypeSchema = true)
//    })
//    public ResponseDTO<String> delete(
//            @PathVariable(value = "id") Long id
//    ) {
//
//        branchInformationService.deleteBranchSingle(id);
//
//        return ResponseDTO.<String>builder()
//                .code(HttpStatus.NO_CONTENT.value())
//                .message("Success")
//                .data("게시글이 삭제되었습니다.")
//                .build();
//    }

    /**
     * 분사무소 데이터 조회 - 페이징
     */
    @GetMapping
    @Operation(summary = "분사무소 조회 - 페이징", description = "분사무소 정보를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<Page<BranchInformationResponseDTO>> selectBranchInformation(
            @PageableDefault(sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {

        Page<BranchInformation> branches = branchInformationRepository.findAllByOrderByOrderNumber(pageable);
        Page<BranchInformationResponseDTO> result = branches.map(BranchInformationResponseDTO::toDTO);

        return ResponseDTO.<Page<BranchInformationResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();

    }

    /**
     * 분사무소 데이터 조회 - 전체
     */
    @GetMapping("/all")
    @Operation(summary = "분사무소 조회 - 전체", description = "분사무소 정보를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<List<BranchInformationResponseDTO>> selectBranchInformationAll() {
        List<BranchInformation> branches = branchInformationRepository.findAllByOrderByOrderNumber();
        List<BranchInformationResponseDTO> result = branches.stream()
                .map(BranchInformationResponseDTO::toDTO)
                .toList();

        return ResponseDTO.<List<BranchInformationResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    /**
     * 분사무소 데이터 조회 - 단건
     *
     * @return :: BranchInformationResponseDTO
     */
    @GetMapping("/{id}")
    @Operation(summary = "분사무소 단건 조회", description = "분사무소 정보를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<?> selectBranchById(
            @PathVariable(value = "id") Long id
    ) {
        BranchInformation branch = branchInformationService.findBranchInformation(id);
        BranchInformationResponseDTO result = BranchInformationResponseDTO.toDTO(branch);

        if (branch.getLocationMapImage() != null) {
            List<FileResponseDTO> locationMap = fileService.selectFileList(branch.getLocationMapImage().getId());
            result.setLocationMapImage(locationMap.getFirst());
        }
        if (branch.getBranchIntroImage() != null) {
            List<FileResponseDTO> introImage = fileService.selectFileList(branch.getBranchIntroImage().getId());
            result.setBranchIntroImage(introImage);
        }

        return ResponseDTO.<BranchInformationResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    /**
     * @param fileGroup
     */
    private List<FileResponseDTO> getFileResponse(Optional<FileGroup> fileGroup) {
        return fileGroup.map(group -> fileService.selectFileList(group.getId()))
                .orElse(Collections.emptyList());
    }
}
