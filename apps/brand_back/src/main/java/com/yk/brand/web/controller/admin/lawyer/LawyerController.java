package com.yk.brand.web.controller.admin.lawyer;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yk.brand.app.branch_information.repository.BranchInformationRepository;
import com.yk.brand.app.center_information.repository.CenterInformationRepository;
import com.yk.brand.app.lawyer.LawyerService;
import com.yk.brand.app.lawyer.repository.LawyerRepository;
import com.yk.brand.app.lawyer_center_mapping.LawyerCenterMappingService;
import com.yk.brand.app.lawyer_center_mapping.repository.LawyerCenterMappingRepository;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.common.service.file.FileSaveDTO;
import com.yk.brand.common.service.file.LocalFileService;
import com.yk.brand.entity.BranchInformation;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Lawyer;
import com.yk.brand.entity.mapping.LawyerCenterMapping;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.admin.lawyer.dto.*;
import com.yk.brand.web.controller.api.lawyer.ApiLawyerController;
import com.yk.brand.web.controller.api.lawyer.dto.ApiBackgroundDTO;
import com.yk.brand.web.controller.api.lawyer.dto.ApiLawyerResponseDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/lawyer")
@Tag(name = "구성원")
public class LawyerController {

  private final LawyerService lawyerService;
  private final LocalFileService localFileService;
  private final LawyerCenterMappingService lawyerCenterMappingService;
  private final ObjectMapper objectMapper;

  private final LawyerRepository lawyerRepository;
  private final CommonCodeRepository commonRepository;
  private final BranchInformationRepository branchInformationRepository;
  private final CenterInformationRepository centerInformationRepository;
  private final LawyerCenterMappingRepository lawyerCenterMappingRepository;

  // Cache clear 용
  // TODO - 추후 해당로직에서 관리하게 변경 필요
  private final ApiLawyerController apiLawyerController;

  @Operation(summary = "구성원 추가(변호사)", description = "변호사를 추가합니다.")
  @ApiResponses(value = {
          @ApiResponse(responseCode = "200", description = "추가 성공", useReturnTypeSchema = true)
  })
  @PostMapping
  public ResponseEntity<ResponseDTO<LawyerResponseDTO>> insertLawyer(@RequestPart(value = "lawyerData", required = false) @Valid LawyerInsertDTO lawyerInsertDTO, @RequestPart(value = "images", required = false) MultipartFile lawyerImage ) throws Exception {
    Lawyer lawyer = getValidationReturnLawyer(
            lawyerInsertDTO.getCommonCodeMembershipClassificationParentId(),
            lawyerInsertDTO.getCommonCodeMembershipClassificationChildId(),
            lawyerInsertDTO.getBranchInformation(),
            lawyerInsertDTO.getCommonCodeJobTitle(),
            lawyerInsertDTO.createEntity(),
            lawyerInsertDTO.getBackgroundDTO()
    );

      checkFileReturnLawyer(lawyerImage, lawyer);

      apiLawyerController.clearCache();

      return ResponseEntity.ok(
            ResponseDTO.<LawyerResponseDTO>builder()
                    .code(HttpStatus.OK.value())
                    .message("Success")
                    .timeStamp(LocalDateTime.now())
                    .data(getLawyerResponseDTO(lawyerService.insertLawyer(lawyer)))
                    .build()
    );
  }

//  @PutMapping("/{id}")
  @PatchMapping("/{id}")
  public ResponseEntity<ResponseDTO<LawyerResponseDTO>> updateLawyer(@PathVariable("id") Long id, @RequestPart(value = "lawyerData", required = false) @Valid LawyerUpadteDTO lawyerUpadteDTO, @RequestPart(value = "images", required = false) MultipartFile lawyerImage) throws Exception {
    lawyerRepository.findById(id).orElseThrow(EntityNotFoundException::new);
    Lawyer updateDataLawyer = getValidationReturnLawyer(
            lawyerUpadteDTO.getCommonCodeMembershipClassificationParentId(),
            lawyerUpadteDTO.getCommonCodeMembershipClassificationChildId(),
            lawyerUpadteDTO.getBranchInformation(),
            lawyerUpadteDTO.getCommonCodeJobTitle(),
            lawyerUpadteDTO.createEntity(),
            lawyerUpadteDTO.getBackgroundDTO()
    );

      checkFileReturnLawyer(lawyerImage, updateDataLawyer);

      Lawyer lawyer = lawyerService.updateLawyer(id, updateDataLawyer);

      apiLawyerController.clearCache();

    return ResponseEntity.ok(
            ResponseDTO.<LawyerResponseDTO>builder()
                    .code(HttpStatus.OK.value())
                    .message("Success")
                    .timeStamp(LocalDateTime.now())
                    .data(getLawyerResponseDTO(lawyer))
                    .build()
    );
  }

  @DeleteMapping
  public ResponseEntity<ResponseDTO<String>> deleteLawyer( @RequestBody List<Long> lawyerIds) {
    lawyerService.deletedByLawyerIds(lawyerIds);
    apiLawyerController.clearCache();
    return ResponseEntity.ok(
            ResponseDTO.<String>builder()
                    .code(HttpStatus.OK.value())
                    .message("Success")
                    .timeStamp(LocalDateTime.now())
                    .data("Success")
                    .build()
    );
  }

  @Operation(summary = "구성원 리스트", description = "변호사 리스트를 불러옵니다.")
  @ApiResponses(value = {
          @ApiResponse(responseCode = "200", description = "호출 성공", useReturnTypeSchema = true)
  })
  @GetMapping
  public ResponseDTO<List<LawyerResponseDTO>> getLawyerList() {
    return
            ResponseDTO.<List<LawyerResponseDTO>>builder()
                    .code(HttpStatus.OK.value())
                    .message("Success")
                    .timeStamp(LocalDateTime.now())
                    .data(lawyerService.getSortedLawyers()
                            .stream()
                            .map(this::getLawyerResponseDTO)
                            .toList()
                    )
                    .build();
  }


  @Operation(summary = "구성원 센터별 리스트", description = "구성원 센터별 리스트.")
  @ApiResponses(value = {
          @ApiResponse(responseCode = "200", description = "호출 성공", useReturnTypeSchema = true)
  })
  @GetMapping("{centerId}")
  public ResponseDTO<List<LawyerResponseDTO>> getLawyerListGroupByCenterInformation(@PathVariable Long centerId) {
    CenterInformation centerInformation = centerInformationRepository.findById(centerId).orElseThrow(() -> new EntityNotFoundException("centerId 존재 하지 않습니다."));
    List<LawyerCenterMapping> lawyerCenterList = lawyerCenterMappingRepository.findByCenterInformationId(centerInformation.getId(), Sort.by(Sort.Direction.ASC, "orderNumber"));

    return
            ResponseDTO.<List<LawyerResponseDTO>>builder()
                    .code(HttpStatus.OK.value())
                    .message("Success")
                    .timeStamp(LocalDateTime.now())
                    .data(lawyerCenterList.stream()
                            .filter(mapping -> mapping.getLawyer().getUseStatus() != UseStatus.DISABLED)
                            .map(mapping -> {
                              LawyerResponseDTO lawyerResponseDTO = getLawyerResponseDTO(mapping.getLawyer());
                              lawyerResponseDTO.setOrderNumber(mapping.getOrderNumber());
                              return lawyerResponseDTO;
                            }).toList()// Lawyer 객체를 가져와서 DTO로 변환
                    )
                    .build();
  }

  @Operation(summary = "구성원 센터별 순서 변경", description = "구성원 센터별 순서 변경.")
  @ApiResponses(value = {
          @ApiResponse(responseCode = "200", description = "호출 성공", useReturnTypeSchema = true)
  })
  @PostMapping("/{centerId}/order")
//  public ResponseDTO<List<LawyerResponseDTO>> getLawyerListGroupByCenterInformation(       @PathVariable Long centerId,
  public ResponseDTO<List<LawyerResponseDTO>> getLawyerListGroupByCenterInformation(@PathVariable Long centerId, @RequestBody List<LawyerCenterUpdateMappingDTO> lawyerCenterUpdateMappingDTOList) {
    CenterInformation centerInformation = centerInformationRepository.findById(centerId).orElseThrow(() -> new EntityNotFoundException("centerId Not Found"));
    List<LawyerCenterMapping> lawyerCenterList =lawyerCenterMappingService.updateLawyerCenterMappingOrder(centerInformation, lawyerCenterUpdateMappingDTOList);

    apiLawyerController.clearCache();
    return
        ResponseDTO.<List<LawyerResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .timeStamp(LocalDateTime.now())
                .data(lawyerCenterList.stream()
                                .filter(mapping -> mapping.getLawyer().getUseStatus() != UseStatus.DISABLED)
                                .map(mapping -> {
                                  mapping.getLawyer().setOrderNumber(mapping.getOrderNumber()); // orderNumber 주입
                                  return this.getLawyerResponseDTO(mapping.getLawyer());
                                })  // Lawyer 객체를 가져와서 DTO로 변환
                                .collect(Collectors.toList())
//                            .stream()
//                            .map(this::getLawyerResponseDTO)
//                            .toList()
                )
                .build();
  }

  /** Batch Insert, Update 센터별 구성원 추가 */

  //BatchInsert
  @Operation(summary = "구성원 Batch Insert", description = "구성원 센터별로 추가")
  @ApiResponses(value = {
          @ApiResponse(responseCode = "200", description = "배치인서트 성공", useReturnTypeSchema = true)
  })
  @PostMapping("/batch")
  public ResponseEntity<ResponseDTO<LawyerResponseDTO>> batchInsertLawyer(@RequestPart(value = "lawyerData", required = false) @Valid LawyerInsertDTO lawyerInsertDTO, @RequestPart(value = "images", required = false) MultipartFile lawyerImage ) throws Exception {
    Lawyer lawyer = getValidationReturnLawyer(
            lawyerInsertDTO.getCommonCodeMembershipClassificationParentId(),
            lawyerInsertDTO.getCommonCodeMembershipClassificationChildId(),
            lawyerInsertDTO.getBranchInformation(),
            lawyerInsertDTO.getCommonCodeJobTitle(),
            lawyerInsertDTO.createEntity(),
            lawyerInsertDTO.getBackgroundDTO()
    );

    checkFileReturnLawyer(lawyerImage, lawyer);

    //센터 존재 여부 검증 필요시 스킵
    validateLawyerIdsExist(lawyerInsertDTO.getEnabledCenter());

    apiLawyerController.clearCache();

    return ResponseEntity.ok(
            ResponseDTO.<LawyerResponseDTO>builder()
                    .code(HttpStatus.OK.value())
                    .message("Success")
                    .timeStamp(LocalDateTime.now())
                    .data(getBatchLawyerResponseDTO(lawyerCenterMappingService.insertLawyer(lawyer, lawyerInsertDTO.getEnabledCenter())))
                    .build()
    );
  }

  // TODO /batch/{id} API 주소 위치가 적절한가? 아니라면 어디 위치해야하는가 고민
  //BatchUpdate
  @PatchMapping("/batch/{id}")
  public ResponseEntity<ResponseDTO<LawyerResponseDTO>> batchUpdateLawyer(@PathVariable("id") Long id, @RequestPart(value = "lawyerData", required = false) @Valid LawyerUpadteDTO lawyerUpadteDTO, @RequestPart(value = "images", required = false) MultipartFile lawyerImage) throws Exception {
    lawyerRepository.findById(id).orElseThrow(EntityNotFoundException::new);
    Lawyer updateDataLawyer = getValidationReturnLawyer(
            lawyerUpadteDTO.getCommonCodeMembershipClassificationParentId(),
            lawyerUpadteDTO.getCommonCodeMembershipClassificationChildId(),
            lawyerUpadteDTO.getBranchInformation(),
            lawyerUpadteDTO.getCommonCodeJobTitle(),
            lawyerUpadteDTO.createEntity(),
            lawyerUpadteDTO.getBackgroundDTO()
    );

    checkFileReturnLawyer(lawyerImage, updateDataLawyer);

    //센터 존재 여부 검증 필요시 스킵
    validateLawyerIdsExist(lawyerUpadteDTO.getEnabledCenter());

    Lawyer lawyer = lawyerCenterMappingService.updateLawyer(id, updateDataLawyer,lawyerUpadteDTO.getEnabledCenter());

    apiLawyerController.clearCache();

    return ResponseEntity.ok(
            ResponseDTO.<LawyerResponseDTO>builder()
                    .code(HttpStatus.OK.value())
                    .message("Success")
                    .timeStamp(LocalDateTime.now())
                    .data(getBatchLawyerResponseDTO(lawyer))
                    .build()
    );
  }


  //------------------------컨트롤러 비즈니스 로직------------------------
  //BackgroundDTO 객체로 리턴
  private BackgroundDTO getBackgroundDTOStringToJson(Lawyer lawyer) {
    try {
      return objectMapper.readValue(lawyer.getBackground(), BackgroundDTO.class);
    } catch (JsonProcessingException e) {
      throw new IllegalArgumentException(e);
    }
  }

  //"[1,2,3]" 배열로 리턴
  private Long[] getStringToArray(String jsonArrayString) {
    try {
      return jsonArrayString == null ? null : objectMapper.readValue(jsonArrayString, Long[].class);
    } catch (JsonProcessingException e) {
      throw new IllegalArgumentException("Invalid JSON array: " + jsonArrayString, e);
    }
  }

  //자주 리턴에 사용되는 LawyerResponseDTO 메서드화
  //getBatchLawyerResponseDTO 와 같이 싱크 맞춰 주세요 lawyerCenterMappingList(lawyerCenterMappingDTOList) 제외
  private LawyerResponseDTO getLawyerResponseDTO(Lawyer lawyer) {
    return LawyerResponseDTO.builder()
            .id(lawyer.getId())
            .name(lawyer.getName())
            .enName(lawyer.getEnName())
            .trainee(lawyer.getTrainee())
            .career(lawyer.getCareer())
            .professionalJob(lawyer.getProfessionalJob())
            .judicialTrainingClass(lawyer.getJudicialTrainingClass())
            .barExamClass(lawyer.getBarExamClass())
            .email(lawyer.getEmail())
            .emailUseStatus(lawyer.getEmailUseStatus())
            .jobTitleUseStatus(lawyer.getJobTitleUseStatus())
            .dateOfJoining(lawyer.getDateOfJoining())
            .dateOfResignation(lawyer.getDateOfResignation())
            .dateOfBirth(lawyer.getDateOfBirth())
            .employmentReportDate(lawyer.getEmploymentReportDate())
            .imagesUrl(lawyer.getImagesUrl())
            .imagesName(lawyer.getImagesName())
            .useStatus(lawyer.getUseStatus())
//            .orderNumber(lawyer.getOrderNumber())
            .commonCodeMembershipClassificationParentId(lawyer.getCommonCodeMembershipClassificationParentId() == null ? null : lawyer.getCommonCodeMembershipClassificationParentId().getId())
            .commonCodeMembershipClassificationChildId(lawyer.getCommonCodeMembershipClassificationChildId() == null ? null : lawyer.getCommonCodeMembershipClassificationChildId().getId())
            .commonCodeJobTitle(lawyer.getCommonCodeJobTitle() == null ? null : lawyer.getCommonCodeJobTitle().getId())
            .branchInformation(lawyer.getBranchInformation() == null ? null : lawyer.getBranchInformation().getId())
            .backgroundDTO(getBackgroundDTOStringToJson(lawyer))
            .careerClassification(getStringToArray(lawyer.getCareerClassification()))
            .associationRegistrationSpecialization(getStringToArray(lawyer.getAssociationRegistrationSpecialization()))
            .enabledCenter(getStringToArray(lawyer.getEnabledCenter()))
            .business(getStringToArray(lawyer.getBusiness()))
            .primaryLawyer(lawyer.isPrimaryLawyer())
            .build();
  }

  //Batch 용 자주 리턴에 사용되는 LawyerResponseDTO 메서드화
  private LawyerResponseDTO getBatchLawyerResponseDTO(Lawyer lawyer) {
    List <LawyerCenterMappingDTO> lawyerCenterMappingDTOList = new ArrayList<>();
    if(!lawyer.getLawyerCenterMapping().isEmpty()) {
      List<LawyerCenterMapping> list = lawyer.getLawyerCenterMapping();
      Iterator<LawyerCenterMapping> iterator = list.iterator();
      while (iterator.hasNext()) {
        LawyerCenterMapping mapping = iterator.next();
        lawyerCenterMappingDTOList.add(LawyerCenterMappingDTO.builder()
                .id(mapping.getId())
                .lawyerId(mapping.getLawyer().getId())
                .centerId(mapping.getCenterInformation().getId())
                .orderNumber(mapping.getOrderNumber())
                .build());
      }
    }

    //getLawyerResponseDTO 와 같이 싱크 맞춰 주세요 lawyerCenterMappingList(lawyerCenterMappingDTOList) 제외
    return LawyerResponseDTO.builder()
            .id(lawyer.getId())
            .name(lawyer.getName())
            .enName(lawyer.getEnName())
            .trainee(lawyer.getTrainee())
            .career(lawyer.getCareer())
            .professionalJob(lawyer.getProfessionalJob())
            .judicialTrainingClass(lawyer.getJudicialTrainingClass())
            .barExamClass(lawyer.getBarExamClass())
            .email(lawyer.getEmail())
            .emailUseStatus(lawyer.getEmailUseStatus())
            .jobTitleUseStatus(lawyer.getJobTitleUseStatus())
            .dateOfJoining(lawyer.getDateOfJoining())
            .dateOfResignation(lawyer.getDateOfResignation())
            .dateOfBirth(lawyer.getDateOfBirth())
            .employmentReportDate(lawyer.getEmploymentReportDate())
            .imagesUrl(lawyer.getImagesUrl())
            .imagesName(lawyer.getImagesName())
            .useStatus(lawyer.getUseStatus())
            .orderNumber(lawyer.getOrderNumber())
            .commonCodeMembershipClassificationParentId(lawyer.getCommonCodeMembershipClassificationParentId() == null ? null : lawyer.getCommonCodeMembershipClassificationParentId().getId())
            .commonCodeMembershipClassificationChildId(lawyer.getCommonCodeMembershipClassificationChildId() == null ? null : lawyer.getCommonCodeMembershipClassificationChildId().getId())
            .commonCodeJobTitle(lawyer.getCommonCodeJobTitle() == null ? null : lawyer.getCommonCodeJobTitle().getId())
            .branchInformation(lawyer.getBranchInformation() == null ? null : lawyer.getBranchInformation().getId())
            .backgroundDTO(getBackgroundDTOStringToJson(lawyer))
            .careerClassification(getStringToArray(lawyer.getCareerClassification()))
            .associationRegistrationSpecialization(getStringToArray(lawyer.getAssociationRegistrationSpecialization()))
            .enabledCenter(getStringToArray(lawyer.getEnabledCenter()))
            .business(getStringToArray(lawyer.getBusiness()))
            .primaryLawyer(lawyer.isPrimaryLawyer())
            .lawyerCenterMappingList(lawyerCenterMappingDTOList)
            .build();
  }

  //검증 로직
  public Lawyer getValidationReturnLawyer(Long membershipClassificationParentId, Long membershipClassificationChildId, Long branchInformationId,  Long commonCodeJobTitle, Lawyer lawyer, BackgroundDTO backgroundDTO) throws Exception {
    //    CommonCode 존재 유무 검증
    CommonCode commonCodeMembershipClassificationParentId = commonRepository.findById(membershipClassificationParentId)
            .orElseThrow(() -> new EntityNotFoundException("commonCodeMembershipClassificationParentId가 존재 하지 않습니다."));

    //    CommonCode 존재 유무 검증
    CommonCode commonCodeMembershipClassificationChildId = null;
    if (membershipClassificationChildId != null && membershipClassificationChildId > 0) {
      commonCodeMembershipClassificationChildId = commonRepository.findById(membershipClassificationChildId)
              .orElseThrow(() -> new EntityNotFoundException("commonCodeMembershipClassificationChildId가 존재 하지 않습니다."));
    }

    //Branch(지사) 소속 지사 존재 유무 검증
    BranchInformation branchInformation = branchInformationRepository.findById(branchInformationId)
            .orElseThrow(() -> new EntityNotFoundException("Branch(지사) 소속 지사 존재하지 않습니다."));

    //    CommonCode 존재 유무 검증
    CommonCode commonCodeJobTitleCode = commonRepository.findById(commonCodeJobTitle)
            .orElseThrow(() -> new EntityNotFoundException("commonCodeJobTitle가 존재 하지 않습니다."));

    //변호사 상세 약력, 논문 및 저서, 수상실적, 인사말 JSON 데이터로 받음
    String backgroundDtoString = objectMapper.writeValueAsString(backgroundDTO);

    lawyer.setCommonCodeMembershipClassificationParentId(commonCodeMembershipClassificationParentId);
    lawyer.setCommonCodeMembershipClassificationChildId(commonCodeMembershipClassificationChildId);
    lawyer.setBranchInformation(branchInformation);
    lawyer.setCommonCodeJobTitle(commonCodeJobTitleCode);
    lawyer.setBackground(backgroundDtoString);

    return lawyer;
  }

  //파일 물리 저장
  private FileGroup fileUpload(MultipartFile lawyerImage){
    return localFileService.upload(
    FileSaveDTO.builder()
            .file(lawyerImage)
            .isMobile(false)
            .build()
    , "lawyer");
  }

  // 변호사 이미지 설정을 위한 private 메서드
  private void checkFileReturnLawyer(MultipartFile lawyerImage, Lawyer lawyer) {
    if (lawyerImage != null && !lawyerImage.isEmpty()) {
      FileGroup fileGroup = fileUpload(lawyerImage);
      lawyer.setImagesUrl(fileGroup.getFiles().getFirst().getPath());
      lawyer.setImagesName(fileGroup.getFiles().getFirst().getName());
    }
  }

  //센터 데이터 있는지 검증
  public void validateLawyerIdsExist(List<Long> ids) {
    List<CenterInformation> foundCenters = centerInformationRepository.findAllById(ids);

    if (foundCenters.size() != ids.size()) {
      throw new IllegalArgumentException("존재하지 않는 ID(센터)가 포함되어 있습니다.");
    }
  }

  /**
   * 구성원 Option data
   */
  @Operation(summary = "구성원 Select Option", description = "변호사 리스트를 불러옵니다.")
  @ApiResponses(value = {
          @ApiResponse(responseCode = "200", description = "호출 성공", useReturnTypeSchema = true)
  })
  @GetMapping("/options")
  public ResponseDTO<List<LawyerSelectDTO>> getLawyerOptions() {

    List<Lawyer> selectAll = lawyerRepository.findFetchAllBy();
    List<LawyerSelectDTO> result = selectAll.stream()
            .filter(lawyer -> lawyer.getUseStatus().equals(UseStatus.ENABLED))
            .sorted(Comparator.comparing(Lawyer::getId))
            .map(LawyerSelectDTO::toDTO)
            .toList();

    return ResponseDTO.<List<LawyerSelectDTO>>builder()
                    .code(HttpStatus.OK.value())
                    .message("Success")
                    .timeStamp(LocalDateTime.now())
                    .data(result)
                    .build();
  }


//  public ApiLawyerResponseDTO convertLawyer(Lawyer lawyer) {
//    try {
//      // background convert
//      ApiBackgroundDTO apiBackgroundDTO = objectMapper.readValue(lawyer.getBackground(), ApiBackgroundDTO.class);
////      HashSet<Long> business = backgroundDTO.getBusiness() == null
////              ? null
////              : om.readValue(backgroundDTO.getBusiness(), new TypeReference<HashSet<Long>>() {});
////      ApiBackgroundDTO apiBackgroundDTO = ApiBackgroundDTO.entityToDto(backgroundDTO, business);
//      HashSet<Long> business = objectMapper.readValue(lawyer.getBusiness(), new TypeReference<HashSet<Long>>() {});
//
//
//      // commonCode convert
//      HashSet<Long> enabledCenter = objectMapper.readValue(lawyer.getEnabledCenter(), new TypeReference<HashSet<Long>>() {});
//
//      // commonCode convert
//      HashSet<Long> careerClassification = objectMapper.readValue(lawyer.getCareerClassification(), new TypeReference<HashSet<Long>>() {});
//      HashSet<Long> associationRegistrationSpecialization = objectMapper.readValue(lawyer.getAssociationRegistrationSpecialization(), new TypeReference<HashSet<Long>>() {});
//
//      // result set
//      ApiLawyerResponseDTO resultLawyer = ApiLawyerResponseDTO.entityToDto(lawyer);
//      resultLawyer.setCareerClassification(careerClassification);
//      resultLawyer.setAssociationRegistrationSpecialization(associationRegistrationSpecialization);
//      resultLawyer.setBackgroundDTO(apiBackgroundDTO);
//      resultLawyer.setBusiness(business);
//      resultLawyer.setEnabledCenter(enabledCenter);
//
//      return resultLawyer;
//    }catch (JsonProcessingException e){
//      throw new IllegalArgumentException("Lawyer JSON PARSE ERROR");
//    }
//  }
}
