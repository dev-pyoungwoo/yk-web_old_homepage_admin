package com.yk.brand.web.controller.admin.common;

import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.enums.CounselingStatus;
import com.yk.brand.enums.CounselingType;
import com.yk.brand.enums.RegionCode;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.web.controller.admin.common.dto.CommonCodeInsertDTO;
import com.yk.brand.web.controller.admin.common.dto.CommonCodeResponseDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.Assert;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@RequiredArgsConstructor
@RestController
@RequestMapping("/admin/v1/code")
@Tag(name = "공통코드")
public class CommonCodeController {
    private final CommonCodeRepository commonCodeRepository;

    @GetMapping
    public ResponseEntity<ResponseDTO<List<CommonCodeResponseDTO>>> findAll() {
        List<CommonCode> commonCodes = commonCodeRepository.findFetchAllBy();
        List<CommonCodeResponseDTO> list = commonCodes.stream()
                .map(CommonCodeResponseDTO::entityToDto)
                .collect(Collectors.toCollection(ArrayList::new));

        // 지역 코드 enum 정보
        List<CommonCodeResponseDTO> regionInfo = Stream.of(RegionCode.values())
                .map(region -> CommonCodeResponseDTO.builder()
                        .parentId(null)
                        .groupCode("REGION_CODE")
                        .id(region.name())
                        .code(region.name())            // CODE
                        .name(region.getRegionCode())   // 노출될 텍스트
                        .build())
                .toList();

        // 상태 코드 enum 정보
        List<CommonCodeResponseDTO> stateInfo = Stream.of(UseStatus.values())
                .map(state -> CommonCodeResponseDTO.builder()
                        .parentId(null)
                        .groupCode("USE_STATUS")
                        .id(state.name())
                        .code(state.name())
                        .name(state.equals(UseStatus.ENABLED) ? "공개" : "비공개") // 노출 이름
                        .build())
                .toList();

        // 상담방법 enum 정보
        List<CommonCodeResponseDTO> counselingTypeInfo = Stream.of(CounselingType.values())
                .map(state -> CommonCodeResponseDTO.builder()
                        .parentId(null)
                        .groupCode("COUNSELING_TYPE")
                        .id(state.name())
                        .code(state.name())
                        .name(state.getDescription()) // 노출 이름
                        .build())
                .toList();

        // 상담신청상태 enum 정보
        List<CommonCodeResponseDTO> counselingStatusInfo = Stream.of(CounselingStatus.values())
                .map(state -> CommonCodeResponseDTO.builder()
                        .parentId(null)
                        .groupCode("COUNSELING_STATUS")
                        .id(state.name())
                        .code(state.name())
                        .name(state.getDescription()) // 노출 이름
                        .build())
                .toList();

        list.addAll(regionInfo);
        list.addAll(stateInfo);
        list.addAll(counselingTypeInfo);
        list.addAll(counselingStatusInfo);

        return ResponseEntity.ok(
                ResponseDTO.<List<CommonCodeResponseDTO>>builder()
                        .code(HttpStatus.OK.value())
                        .message("Success")
                        .timeStamp(LocalDateTime.now())
                        .data(list)
                        .build()
        );
    }

    @PostMapping
    @Transactional
    @Operation(summary = "공통 코드 추가", description = "공통 코드(CommonCode) 추가")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "코드 추가 성공", useReturnTypeSchema = true)
    })
    public ResponseEntity<ResponseDTO<CommonCodeResponseDTO>> create(@RequestBody @Valid CommonCodeInsertDTO commonCodeInsertDTO) {
        CommonCode saveEntity = commonCodeInsertDTO.createEntity();

        if (commonCodeInsertDTO.getParentId() != null) {
            CommonCode parentCode = commonCodeRepository.findById(commonCodeInsertDTO.getParentId())
                    .orElseThrow(EntityNotFoundException::new);

            saveEntity.setParent(parentCode);
        }

        CommonCode commonCode = commonCodeRepository.save(saveEntity);

        return ResponseEntity.ok(
                ResponseDTO.<CommonCodeResponseDTO>builder()
                        .code(HttpStatus.OK.value())
                        .message("Success")
                        .timeStamp(LocalDateTime.now())
                        .data(CommonCodeResponseDTO.entityToDto(commonCode))
                        .build()
        );
    }

    @PutMapping("/{id}")
    @Transactional
    @Operation(summary = "공통 코드 추가", description = "공통 코드(CommonCode) 추가")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "코드 추가 성공", useReturnTypeSchema = true)
    })
    public ResponseEntity<ResponseDTO<CommonCodeResponseDTO>> update(@PathVariable("id") Long id, @RequestBody @Valid CommonCodeInsertDTO commonCodeInsertDTO) {
        CommonCode findCode = commonCodeRepository.findById(id)
                .orElseThrow(EntityNotFoundException::new);

        findCode.setParent(null);

        if (commonCodeInsertDTO.getParentId() != null) {
            Assert.state(!id.equals(commonCodeInsertDTO.getParentId()), "자신과 동일한 코드를 상위코드로 지정 할 수 없습니다.");

            CommonCode parent = commonCodeRepository.findById(commonCodeInsertDTO.getParentId())
                    .orElseThrow(EntityNotFoundException::new);

            if (parent.getParent() != null) {
                Assert.state(!id.equals(parent.getParent().getId()), "상호 참조할 수 없습니다.");
            }

            findCode.setParent(parent);
        }

        findCode.update(commonCodeInsertDTO.createEntity());

        return ResponseEntity.ok(
                ResponseDTO.<CommonCodeResponseDTO>builder()
                        .code(HttpStatus.OK.value())
                        .message("Success")
                        .timeStamp(LocalDateTime.now())
                        .data(CommonCodeResponseDTO.entityToDto(findCode))
                        .build()
        );
    }
}
