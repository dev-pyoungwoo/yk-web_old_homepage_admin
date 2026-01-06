//package com.yk.brand.web.controller.admin.lawyer.order;
//
//import com.fasterxml.jackson.core.JsonProcessingException;
//import com.fasterxml.jackson.databind.ObjectMapper;
//import com.yk.brand.app.center_information.repository.CenterInformationRepository;
//import com.yk.brand.app.lawyer.LawyerService;
//import com.yk.brand.app.lawyer.repository.LawyerRepository;
//import com.yk.brand.app.lawyer_center_mapping.repository.LawyerCenterMappingRepository;
//import com.yk.brand.entity.CenterInformation;
//import com.yk.brand.entity.Lawyer;
//import com.yk.brand.entity.mapping.LawyerCenterMapping;
//import com.yk.brand.enums.UseStatus;
//import com.yk.brand.exception.EntityNotFoundException;
//import com.yk.brand.web.controller.admin.lawyer.dto.BackgroundDTO;
//import com.yk.brand.web.controller.admin.lawyer.dto.LawyerResponseDTO;
//import com.yk.brand.web.controller.admin.lawyer.dto.LawyerUpadteDTO;
//import com.yk.brand.web.utils.ResponseDTO;
//import io.swagger.v3.oas.annotations.Operation;
//import io.swagger.v3.oas.annotations.responses.ApiResponse;
//import io.swagger.v3.oas.annotations.responses.ApiResponses;
//import lombok.RequiredArgsConstructor;
//import org.springframework.data.domain.Sort;
//import org.springframework.http.HttpStatus;
//import org.springframework.web.bind.annotation.*;
//
//import java.time.LocalDateTime;
//import java.util.List;
//import java.util.stream.Collectors;
//
//@RestController
//@RequiredArgsConstructor
//@RequestMapping("/admin/v1/lawyer/{centerId}/order")
//public class LawyerCenterOrderController {
//  private final ObjectMapper objectMapper;
//
//  private final LawyerService lawyerService;
//  private final LawyerRepository lawyerRepository;
//  private final LawyerCenterMappingRepository lawyerCenterMappingRepository;
//  private final CenterInformationRepository centerInformationRepository;
//
//
////  public List<>  updateLawyerCenterMapping() {}
//
//  @Operation(summary = "구성원 센터별 리스트", description = "구성원 센터별 리스트.")
//  @ApiResponses(value = {
//          @ApiResponse(responseCode = "200", description = "호출 성공", useReturnTypeSchema = true)
//  })
//  @PostMapping
////  public ResponseDTO<List<LawyerResponseDTO>> getLawyerListGroupByCenterInformation(       @PathVariable Long centerId,
//  public void getLawyerListGroupByCenterInformation(@PathVariable Long centerId, @RequestBody List<LawyerUpadteDTO> lawyers) {
//    System.out.println("-------------------------centerId--------------------------");
//    System.out.println(centerId);
//    System.out.println("-------------------------lawyers--------------------------");
//    System.out.println(lawyers);
////    CenterInformation centerInformation = centerInformationRepository.findById(centerId).orElseThrow(() -> new EntityNotFoundException("centerId 존재 하지 않습니다."));
////    List<LawyerCenterMapping> lawyerCenterList = lawyerCenterMappingRepository.findByCenterInformationId(centerInformation.getId(), Sort.by(Sort.Direction.ASC, "orderNumber"));
////
////    return
////            ResponseDTO.<List<LawyerResponseDTO>>builder()
////                    .code(HttpStatus.OK.value())
////                    .message("Success")
////                    .timeStamp(LocalDateTime.now())
////                    .data(lawyerCenterList.stream()
////                                    .filter(mapping -> mapping.getLawyer().getUseStatus() != UseStatus.DISABLED)
////                                    .map(mapping -> this.getLawyerResponseDTO(mapping.getLawyer()))  // Lawyer 객체를 가져와서 DTO로 변환
////                                    .collect(Collectors.toList())
//////                            .stream()
//////                            .map(this::getLawyerResponseDTO)
//////                            .toList()
////                    )
////                    .build();
//  }
//
//  //------------------------컨트롤러 비즈니스 로직------------------------
//  //BackgroundDTO 객체로 리턴
//  private BackgroundDTO getBackgroundDTOStringToJson(Lawyer lawyer) {
//    try {
//      return objectMapper.readValue(lawyer.getBackground(), BackgroundDTO.class);
//    } catch (JsonProcessingException e) {
//      throw new IllegalArgumentException(e);
//    }
//  }
//
//  //"[1,2,3]" 배열로 리턴
//  private Long[] getStringToArray(String jsonArrayString) {
//    try {
//      return jsonArrayString == null ? null : objectMapper.readValue(jsonArrayString, Long[].class);
//    } catch (JsonProcessingException e) {
//      throw new IllegalArgumentException("Invalid JSON array: " + jsonArrayString, e);
//    }
//  }
//
//  //자주 리턴에 사용되는 LawyerResponseDTO 메서드화
//  private LawyerResponseDTO getLawyerResponseDTO(Lawyer lawyer) {
//    return LawyerResponseDTO.builder()
//            .id(lawyer.getId())
//            .name(lawyer.getName())
//            .enName(lawyer.getEnName())
//            .trainee(lawyer.getTrainee())
//            .career(lawyer.getCareer())
//            .professionalJob(lawyer.getProfessionalJob())
//            .judicialTrainingClass(lawyer.getJudicialTrainingClass())
//            .barExamClass(lawyer.getBarExamClass())
//            .email(lawyer.getEmail())
//            .emailUseStatus(lawyer.getEmailUseStatus())
//            .jobTitleUseStatus(lawyer.getJobTitleUseStatus())
//            .dateOfJoining(lawyer.getDateOfJoining())
//            .dateOfResignation(lawyer.getDateOfResignation())
//            .dateOfBirth(lawyer.getDateOfBirth())
//            .imagesUrl(lawyer.getImagesUrl())
//            .imagesName(lawyer.getImagesName())
//            .useStatus(lawyer.getUseStatus())
//            .orderNumber(lawyer.getOrderNumber())
//            .commonCodeMembershipClassificationParentId(lawyer.getCommonCodeMembershipClassificationParentId() == null ? null : lawyer.getCommonCodeMembershipClassificationParentId().getId())
//            .commonCodeMembershipClassificationChildId(lawyer.getCommonCodeMembershipClassificationChildId() == null ? null : lawyer.getCommonCodeMembershipClassificationChildId().getId())
//            .commonCodeJobTitle(lawyer.getCommonCodeJobTitle() == null ? null : lawyer.getCommonCodeJobTitle().getId())
//            .branchInformation(lawyer.getBranchInformation() == null ? null : lawyer.getBranchInformation().getId())
//            .backgroundDTO(getBackgroundDTOStringToJson(lawyer))
//            .careerClassification(getStringToArray(lawyer.getCareerClassification()))
//            .associationRegistrationSpecialization(getStringToArray(lawyer.getAssociationRegistrationSpecialization()))
//            .enabledCenter(getStringToArray(lawyer.getEnabledCenter()))
//            .business(getStringToArray(lawyer.getBusiness()))
//            .primaryLawyer(lawyer.isPrimaryLawyer())
//            .build();
//  }
//}
