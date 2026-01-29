package com.yk.brand.web.controller.admin.center.website_information;

import com.yk.brand.app.website_information.WebsiteInformationService;
import com.yk.brand.app.website_information.repository.WebsiteInformationRepository;
import com.yk.brand.entity.WebsiteInformation;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.admin.center.website_information.dto.WebsiteInformationInsertDTO;
import com.yk.brand.web.controller.admin.center.website_information.dto.WebsiteInformationResponseDTO;
import com.yk.brand.web.controller.admin.center.website_information.dto.WebsiteInformationUpdateDTO;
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

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/website_info")
@Tag(name = "센터 > 공통 기본정보")
public class WebsiteInformationController {

    private final WebsiteInformationRepository websiteInformationRepository;
    private final WebsiteInformationService websiteInformationService;

    /**
     * 웹사이트 정보 등록
     * @param websiteInformationInsertDTO   :: 등록 정보
     */
    @PostMapping
    @Operation(summary = "웹사이트 정보 등록", description = "웹사이트 정보를 등록합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "웹사이트 정보 등록 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<WebsiteInformationResponseDTO> insertWebsiteInformation(
            @Valid @RequestBody WebsiteInformationInsertDTO websiteInformationInsertDTO
    ) {

        WebsiteInformation insertInfo = websiteInformationInsertDTO.toEntity();
        Long representativeLawyerId = websiteInformationInsertDTO.getRepresentativeLawyerId();
        Long adResponsibleLawyerId = websiteInformationInsertDTO.getAdResponsibleLawyerId();

        WebsiteInformation saveInfo = websiteInformationService.create(insertInfo, representativeLawyerId, adResponsibleLawyerId);

        WebsiteInformationResponseDTO result = WebsiteInformationResponseDTO.toDTO(saveInfo);

        if (saveInfo.getRepresentativeLawyerId() != null) result.setRepresentativeLawyerId(saveInfo.getRepresentativeLawyerId().getId());
        if (saveInfo.getAdResponsibleLawyerId() != null) result.setAdResponsibleLawyerId(saveInfo.getAdResponsibleLawyerId().getId());

        return ResponseDTO.<WebsiteInformationResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();

    }

    /**
     * 웹사이트 정보 수정
     * @param id                          :: seq
     * @param websiteInformationUpdateDTO :: 업데이트 정보
     */
    @PatchMapping("/{id}")
    @Operation(summary = "웹사이트 정보 수정", description = "웹사이트 정보를 수정합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "웹사이트 정보 수정 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<WebsiteInformationResponseDTO> updateWebsiteInformation(
            @PathVariable(value = "id") Long id,
            @Valid @RequestBody WebsiteInformationUpdateDTO websiteInformationUpdateDTO
    ) {

        WebsiteInformation websiteInformation = websiteInformationService.update(id, websiteInformationUpdateDTO.toEntity(), websiteInformationUpdateDTO.getRepresentativeLawyerId(), websiteInformationUpdateDTO.getAdResponsibleLawyerId());

        return ResponseDTO.<WebsiteInformationResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(WebsiteInformationResponseDTO.toDTO(websiteInformation))
                .build();
    }

    /**
     * 웹사이트 정보 조회
     */
    @GetMapping
    @Operation(summary = "웹사이트 정보 조회", description = "웹사이트 정보를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "웹사이트 정보 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<Page<WebsiteInformationResponseDTO>> selectWebsiteInformation(
            @PageableDefault(sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {

        Page<WebsiteInformation> websiteInfoCollection = websiteInformationRepository.findAll(pageable);
        // to DTO
        Page<WebsiteInformationResponseDTO> result = websiteInfoCollection.map(WebsiteInformationResponseDTO::toDTO);

        return ResponseDTO.<Page<WebsiteInformationResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();

    }

    /**
     * 웹사이트 정보 조회
     */
    @GetMapping("/{id}")
    @Operation(summary = "웹사이트 정보 단건 조회", description = "웹사이트 정보를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "웹사이트 정보 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<WebsiteInformationResponseDTO> selectWebsiteInformation(
            @PathVariable(value = "id") Long id
    ) {
        WebsiteInformation websiteInformation = websiteInformationRepository.findFetchById(id).orElseThrow(EntityNotFoundException::new);

        WebsiteInformationResponseDTO result = WebsiteInformationResponseDTO.toDTO(websiteInformation);
        if (websiteInformation.getRepresentativeLawyerId() != null) {
            result.setRepresentativeLawyerId(websiteInformation.getRepresentativeLawyerId().getId());
            result.setRepresentativeLawyerName(websiteInformation.getRepresentativeLawyerId().getName());
        }
        if (websiteInformation.getAdResponsibleLawyerId() != null) {
            result.setAdResponsibleLawyerId(websiteInformation.getAdResponsibleLawyerId().getId());
            result.setAdResponsibleLawyerName(websiteInformation.getAdResponsibleLawyerId().getName());
        }

        return ResponseDTO.<WebsiteInformationResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    /**
     * 웹사이트 정보 삭제
     * @param id :: seq
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "웹사이트 정보 단일 삭제", description = "웹사이트 정보를 삭제합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "웹사이트 정보 삭제 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<String> deleteWebsiteInformation(
            @PathVariable(value = "id") Long id
    ) {

        websiteInformationRepository.deleteById(id);

        return ResponseDTO.<String>builder()
                .code(HttpStatus.NO_CONTENT.value())
                .message("Success")
                .data("게시글이 삭제되었습니다.")
                .build();
    }

    /**
     * 웹사이트 정보 삭제
     * @param infoIds 삭제 할 사이트 정보 id 리스트
     */
    @DeleteMapping
    @Operation(summary = "웹사이트 정보 단일 삭제", description = "웹사이트 정보를 삭제합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "웹사이트 정보 삭제 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<String> deleteWebsiteInfoByIds(
            @RequestBody List<Long> infoIds
    ) {

        websiteInformationService.deleteByIds(infoIds);

        return ResponseDTO.<String>builder()
                .code(HttpStatus.NO_CONTENT.value())
                .message("Success")
                .data("게시글이 삭제되었습니다.")
                .build();
    }

}
