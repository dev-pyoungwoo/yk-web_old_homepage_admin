package com.yk.brand.web.controller.admin.center_information;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yk.brand.app.center_information.CenterInformationService;
import com.yk.brand.app.center_information.repository.CenterInformationRepository;
import com.yk.brand.app.center_information.repository.SnsRepository;
import com.yk.brand.common.service.file.FileService;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Sns;
import com.yk.brand.web.controller.admin.center_information.dto.*;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

@Transactional
@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/center_information")
@Tag(name = "센터 정보")
public class CenterInformationController {

    private final CenterInformationRepository centerInformationRepository;
    private final CenterInformationService centerInformationService;
    private final SnsRepository snsRepository;
    private final FileService fileService;
    private final ObjectMapper objectMapper;

    /**
     * 센터 등록
     * @param centerInformationInsertDTO 저장 DTO
     * @param ciImg                      CENTER CI IMAGE
     */
    @PostMapping
    @Operation(summary = "센터 등록", description = "센터를 등록합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "센터 등록 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<CenterInformationResponseDTO> insertCenterInformation(
            @Valid @RequestPart(value = "dto", required = false) CenterInformationInsertDTO centerInformationInsertDTO,
            @RequestPart(value = "ciImg", required = false) MultipartFile ciImg
    ) {

        // 1. 센터 정보 저장
        CenterInformation newCenter = centerInformationInsertDTO.toEntity();
        CenterInformation savedCenter = centerInformationService.create(newCenter, ciImg);
        List<Sns> savedSnsList = new ArrayList<>();

        // 2. SNS 정보 저장
        if (!CollectionUtils.isEmpty(centerInformationInsertDTO.getSnsList())) {
            savedSnsList = saveSnsList(centerInformationInsertDTO.getSnsList(), savedCenter);
        }

        // center response data
        CenterInformationResponseDTO result = CenterInformationResponseDTO.toDTO(savedCenter);
        if (!savedSnsList.isEmpty()) {
            result.setSnsList(
                    savedSnsList.stream()
                            .map(SnsResponseDTO::toDTO)
                            .toList()
            );
        }

        return ResponseDTO.<CenterInformationResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();

    }

    /**
     * 센터 정보 수정
     * @param id                         seq
     * @param centerInformationUpdateDTO UPDATE DATA
     */
    @PatchMapping("/{id}")
    @Operation(summary = "센터 수정", description = "센터정보를 수정합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "수정 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<CenterInformationResponseDTO> updateCenterInformation(
            @PathVariable(value = "id") Long id,
            @Valid @RequestPart(value = "dto", required = false) CenterInformationUpdateDTO centerInformationUpdateDTO,
            @RequestPart(value = "ciImg", required = false) MultipartFile ciImg
    ) {
        CenterInformation updatedCenterInformation = centerInformationUpdateDTO.toEntity();
        CenterInformation savedCenter = centerInformationService.updateCenter(id, updatedCenterInformation, ciImg);
        List<Sns> savedSnsList = new ArrayList<>();

        // 2. SNS 정보 수정
        if (!CollectionUtils.isEmpty(centerInformationUpdateDTO.getSnsList())) {
            savedSnsList = saveSnsList(centerInformationUpdateDTO.getSnsList(), savedCenter);
        }

        // center response data
        CenterInformationResponseDTO result = CenterInformationResponseDTO.toDTO(savedCenter);
        if (!savedSnsList.isEmpty()) {
            result.setSnsList(
                    savedSnsList.stream()
                            .map(SnsResponseDTO::toDTO)
                            .toList()
            );
        }

        return ResponseDTO.<CenterInformationResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    /**
     * 센터 메타 정보 수정
     * @param id   :: seq
     * @param metaDTO :: 메타 정보
     */
    @PatchMapping("/meta/{id}")
    @Operation(summary = "센터 메타 정보 수정", description = "센터 메타정보를 수정합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "수정 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<CenterInformationResponseDTO> updateCenterTag(
            @PathVariable(value = "id") Long id,
            @Valid @RequestBody MetaDTO metaDTO
    ) throws JsonProcessingException {

        CenterInformation centerInformation = centerInformationService.findCenterById(id);

        String meta = objectMapper.writeValueAsString(metaDTO);

        CenterInformationResponseDTO result = CenterInformationResponseDTO.toDTO(
                // update한 entity return
                centerInformationRepository.save(
                        centerInformation.updateCenterMeta(meta)
                )
        );

        return ResponseDTO.<CenterInformationResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    /**
     * 센터 일괄 삭제
     * @param ids SEQ LIST
     */
    @DeleteMapping
    @Operation(summary = "센터 일괄 삭제", description = "센터를 삭제합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "삭제 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<String> deleteCenterInformation(@RequestBody List<Long> ids) {

        centerInformationService.deleteCenter(ids);

        return ResponseDTO.<String>builder()
                .code(HttpStatus.NO_CONTENT.value())
                .message("Success")
                .data("삭제되었습니다.")
                .build();
    }

    /**
     * 센터 데이터 조회
     */
    @GetMapping
    @Operation(summary = "센터 조회", description = "센터를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<List<CenterInformationResponseDTO>> selectCenterInformation() {

        List<CenterInformation> centerInformationList = centerInformationRepository.findAll();
        List<CenterInformationResponseDTO> result = centerInformationList.stream()
                .map(CenterInformationResponseDTO::toDTO).toList();

        return ResponseDTO.<List<CenterInformationResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    @GetMapping("/{id}")
    @Operation(summary = "센터 단건 조회", description = "센터를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<CenterInformationResponseDTO> selectCenterInformationById(@PathVariable(value = "id") Long id) {
        CenterInformation centerInformation = centerInformationRepository.findById(id).orElseThrow();
        CenterInformationResponseDTO result = CenterInformationResponseDTO.toDTO(centerInformation);

        return ResponseDTO.<CenterInformationResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    /**
     * sns 저장
     * @param snsSaveDTOS sns list
     * @param savedCenter center info
     */
    private List<Sns> saveSnsList(List<SnsSaveDTO> snsSaveDTOS, CenterInformation savedCenter) {
        // 수정 seq
        List<Long> modifySeqList = snsSaveDTOS.stream()
                .map(SnsSaveDTO::getId)
                .filter(Objects::nonNull)
                .toList();

        // 1. 수정 할 데이터 SELECT
        Map<Long, Sns> existingSnsMap = snsRepository.findAllById(modifySeqList).stream()
                .collect(Collectors.toMap(Sns::getId, Function.identity()));

        // 2. SAVE
        List<Sns> allSnsList = snsSaveDTOS.stream()
                .map(dto -> {
                    if (dto.getId() != null) { // UPDATE
                        return updateSnsEntity(dto, existingSnsMap);
                    } else {  // INSERT
                        return createSnsEntity(dto, savedCenter);
                    }
                })
                .toList();

        return snsRepository.saveAll(allSnsList); // 엔티티 저장 후 반환
    }

    /**
     * SNS DTO -> ENTITY 변환
     * @param snsSaveDTO  sns dto
     * @param savedCenter 센터 정보
     */
    private Sns createSnsEntity(SnsSaveDTO snsSaveDTO, CenterInformation savedCenter) {
        // 1. ENTITY
        Sns sns = snsSaveDTO.toEntity(savedCenter);

        // 2. ICON SAVE
        if (snsSaveDTO.getIcon() != null) {
            centerInformationService.uploadSnsLogo(sns, snsSaveDTO.getIcon());
        }
        return sns;
    }

    /**
     * SNS UPDATE
     * @param dto            UPDATE DATA
     * @param existingSnsMap DB DATA
     */
    public Sns updateSnsEntity(SnsSaveDTO dto, Map<Long, Sns> existingSnsMap) {
        // 1. VALIDATION
        Sns existing = existingSnsMap.get(dto.getId());
        if (existing == null) {
            throw new IllegalArgumentException("존재하지 않는 SNS ID 입니다: " + dto.getId());
        }

        // 2. UPDATE
        existing.update(dto.toEntity(existing.getCenter()));

        // 3. ICON UPDATE
        if (dto.getIcon() != null) {
            centerInformationService.uploadSnsLogo(existing, dto.getIcon());
        }

        return snsRepository.save(existing);
    }

}
