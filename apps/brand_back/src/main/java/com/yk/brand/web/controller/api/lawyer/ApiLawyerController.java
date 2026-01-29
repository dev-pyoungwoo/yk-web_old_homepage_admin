package com.yk.brand.web.controller.api.lawyer;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yk.brand.app.center_information.repository.CenterInformationRepository;
import com.yk.brand.app.lawyer.repository.LawyerRepository;
import com.yk.brand.app.lawyer_center_mapping.repository.LawyerCenterMappingRepository;
import com.yk.brand.common.web.ClientIpResolver;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Lawyer;
import com.yk.brand.entity.mapping.LawyerCenterMapping;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.api.lawyer.dto.ApiBackgroundDTO;
import com.yk.brand.web.controller.api.lawyer.dto.ApiLawyerResponseDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.HashSet;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/lawyer")
@Tag(name = "Global > 구성원")
public class ApiLawyerController {

  private final LawyerRepository lawyerRepository;
  private final CenterInformationRepository centerInformationRepository;
  private final LawyerCenterMappingRepository lawyerCenterMappingRepository;
  private final ObjectMapper om;
  private List<ApiLawyerResponseDTO> findLawyer;

  private final ClientIpResolver clientIpResolver;

  @GetMapping
  @Operation(summary = "구성원 리스트(사용자)", description = "변호사 리스트를 불러옵니다.")
  @ApiResponses(value = {
          @ApiResponse(responseCode = "200", description = "호출 성공", useReturnTypeSchema = true)
  })
  public ResponseDTO<List<ApiLawyerResponseDTO>> getLawyerList() {
    findLawyer = lawyerRepository.findFetchAllBy()
            .stream()
            .filter(lawyer -> lawyer.getUseStatus() == UseStatus.ENABLED)
            .map(this::convertLawyer)
            .toList();


    return ResponseDTO.<List<ApiLawyerResponseDTO>>builder()
            .code(HttpStatus.OK.value())
            .message("Success")
            .timeStamp(LocalDateTime.now())
            .data(findLawyer)
            .build();
  }

  @Operation(summary = "구성원 센터별 리스트", description = "구성원 센터별 리스트.")
  @ApiResponses(value = {
          @ApiResponse(responseCode = "200", description = "호출 성공", useReturnTypeSchema = true)
  })
  @GetMapping("{centerId}")
  public ResponseDTO<List<ApiLawyerResponseDTO>> getLawyerListGroupByCenterInformation(@PathVariable Long centerId) {
    CenterInformation centerInformation = centerInformationRepository.findById(centerId).orElseThrow(() -> new EntityNotFoundException("centerId 존재 하지 않습니다."));
    List<LawyerCenterMapping> lawyerCenterList = lawyerCenterMappingRepository.findByCenterInformationId(centerInformation.getId(), Sort.by(Sort.Direction.ASC, "orderNumber"));

    LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Seoul"));

    return
            ResponseDTO.<List<ApiLawyerResponseDTO>>builder()
                    .code(HttpStatus.OK.value())
                    .message("Success")
                    .timeStamp(LocalDateTime.now())
                    .data(lawyerCenterList.stream()
                                    .filter(mapping ->  mapping.getLawyer().isActive(now))
                                    .map(mapping -> {
                                      ApiLawyerResponseDTO apiLawyerResponseDTO = this.convertLawyer(mapping.getLawyer());
                                      apiLawyerResponseDTO.setOrderNumber(mapping.getOrderNumber());
                                      return apiLawyerResponseDTO;
                                    }).toList()// Lawyer 객체를 가져와서 DTO로 변환
                    )
                    .build();
  }

  @GetMapping("/clear")
  public void clearCache() {
    findLawyer = null;
  }

  public ApiLawyerResponseDTO convertLawyer(Lawyer lawyer) {
    try {
      // background convert
      ApiBackgroundDTO apiBackgroundDTO = om.readValue(lawyer.getBackground(), ApiBackgroundDTO.class);
//      HashSet<Long> business = backgroundDTO.getBusiness() == null
//              ? null
//              : om.readValue(backgroundDTO.getBusiness(), new TypeReference<HashSet<Long>>() {});
//      ApiBackgroundDTO apiBackgroundDTO = ApiBackgroundDTO.entityToDto(backgroundDTO, business);
//      HashSet<Long> business = om.readValue(lawyer.getBusiness(), new TypeReference<HashSet<Long>>() {});
      List<Long> business = om.readValue(lawyer.getBusiness(), new TypeReference<List<Long>>() {});

      // commonCode convert
//      HashSet<Long> enabledCenter = om.readValue(lawyer.getEnabledCenter(), new TypeReference<HashSet<Long>>() {});
      // 활성화된 센터 변환
      List<Long> enabledCenter = om.readValue(lawyer.getEnabledCenter(), new TypeReference<List<Long>>() {});


      // commonCode convert
      HashSet<Long> careerClassification = om.readValue(lawyer.getCareerClassification(), new TypeReference<HashSet<Long>>() {});
      HashSet<Long> associationRegistrationSpecialization = om.readValue(lawyer.getAssociationRegistrationSpecialization(), new TypeReference<HashSet<Long>>() {});

      // result set
      ApiLawyerResponseDTO resultLawyer = ApiLawyerResponseDTO.entityToDto(lawyer);
      resultLawyer.setCareerClassification(careerClassification);
      resultLawyer.setAssociationRegistrationSpecialization(associationRegistrationSpecialization);
      resultLawyer.setBackgroundDTO(apiBackgroundDTO);
      resultLawyer.setBusiness(business);
      resultLawyer.setEnabledCenter(enabledCenter);

      return resultLawyer;
    }catch (JsonProcessingException e){
      throw new IllegalArgumentException("Lawyer JSON PARSE ERROR");
    }
  }
}
