package com.yk.brand.web.controller.api.common;

import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.enums.*;
import com.yk.brand.web.controller.api.common.dto.ApiCommonCodeResponseDTO;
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

import java.io.IOException;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Transactional
@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/code")
@Tag(name = "Global > 코드")
public class ApiCommonCodeController {

    private final CommonCodeRepository commonCodeRepository;

    @GetMapping
    @Operation(summary = "공통 코드 조회", description = "공통코드를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "공통 코드 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<?> selectCommonCode() throws IOException {
        // return Object
        HashMap<String, Object> result = new HashMap<String, Object>();
        // 전체 데이터 조회
        List<CommonCode> commonCodes = commonCodeRepository.findFetchAllBy();

        // 1. 전체 데이터
        List<ApiCommonCodeResponseDTO> codeDTOList = commonCodes.stream()
                .filter(code -> code.getParent() == null)
                .map(this::filterTree)
                .toList();

        // 2. enum 전체 데이터 여러 Enum 클래스를 받아서 통합
        List<Class<? extends Enum<?>>> enums = List.of(
                BusinessProcessType.class,
                Center.class,
                CommonGroupType.class,
                CounselingPageType.class,
                CounselingStatus.class,
                CounselingType.class,
                GenderType.class,
                RegionCode.class,
                TraineeType.class,
                UseStatus.class
        );

        // last. Set
        result.put("code", codeDTOList);
        result.put("enums", collectEnumData(enums));

        return ResponseDTO.builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    /**
     * 트리 구조 데이터 체크 -> 노출 여부
     */
    private ApiCommonCodeResponseDTO filterTree(CommonCode parentCode) {
        // 부모를 DTO로 변환
        ApiCommonCodeResponseDTO parentDto = ApiCommonCodeResponseDTO.toDTO(parentCode);

        // 자식 중 ENABLED 상태인 노드만 필터
        List<ApiCommonCodeResponseDTO> filteredChildren = parentCode.getChildren().stream()
                .filter(data -> data.getUseStatus().equals(UseStatus.ENABLED))
                .map(this::filterTree) // 재귀적으로 자식의 하위 노드를 필터링
                .toList();

        // 필터링된 자식 노드를 부모 DTO에 추가
        parentDto.setChildren(filteredChildren.isEmpty() ? null : filteredChildren);

        return parentDto;
    }

    private ApiCommonCodeResponseDTO toDTOWithoutChildren(CommonCode commonCode) {
        ApiCommonCodeResponseDTO dto = ApiCommonCodeResponseDTO.toDTO(commonCode);
        dto.setChildren(null);
        return dto;
    }

    // Enum 클래스들을 받아서 모든 값을 하나의 리스트로 반환하는 메서드
    public static List<Enum<?>> collectEnums(Class<? extends Enum<?>>... enumClasses) {
        List<Enum<?>> result = new ArrayList<>();
        for (Class<? extends Enum<?>> enumClass : enumClasses) {
            result.addAll(Arrays.asList(enumClass.getEnumConstants())); // Enum 값 추가
        }
        return result;
    }

    public static List<Map<String, Map<String, String>>> collectEnumData(List<Class<? extends Enum<?>>> enumClasses) {
        List<Map<String, Map<String, String>>> enumList = new ArrayList<>();

        for (Class<? extends Enum<?>> enumClass : enumClasses) {
            // 각 Enum 클래스의 이름 및 데이터를 처리
            Map<String, Map<String, String>> enumData = new HashMap<>();
            Map<String, String> values = Arrays.stream(enumClass.getEnumConstants())
                    .collect(Collectors.toMap(
                            Enum::name, // Enum 이름
                            e -> {
                                try {
                                    // description 필드 접근 여부 확인
                                    var method = e.getClass().getMethod("getDescription");
                                    return (String) method.invoke(e); // description 값 반환
                                } catch (Exception ex) {
                                    return e.name(); // description이 없으면 기본적으로 name 반환
                                }
                            }
                    ));

            // Enum 클래스 이름과 데이터 추가
            enumData.put(enumClass.getSimpleName(), values);
            enumList.add(enumData);
        }

        // 최종 구조로 반환
        return enumList;
    }


}
