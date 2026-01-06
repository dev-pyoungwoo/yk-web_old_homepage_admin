package com.yk.brand.web.controller.api.lawyer.dto;

import com.yk.brand.entity.Lawyer;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Set;

@Builder
@AllArgsConstructor
@NoArgsConstructor( access = AccessLevel.PROTECTED)
@Getter
@ToString
public class ApiLawyerResponseDTO {

  @Schema(description = "고유번호", example = "1")
  private Long id;

  @NotBlank
//  @Size(min = 1, max = 20, message = "1~20 사이로 입력해주세요")
  @Schema(description = "변호사 이름 ex) 양동학, 허홍만, 변광호", example = "양동학")
  private String name;  //이름

  @NotBlank
  @Schema(description = "E-mail", example = "www.naver.com")
  private String email;

  @Schema(description = "구성원 구분 자식", example = "2")
  private Long commonCodeMembershipClassificationChildId;   //구성원 구분 (2뎁스 값을 저장 이유: 2뎁스 데이터에 부모 뎁스 값을 가지고 있음)

  @Schema(description = "경력", example = "판사역임")
  private String career;

  @Schema(description = "경력 옆 서브", example = "")
  private String professionalJob;

  @Setter
  @Schema(description = "경력 구분", example = "\"[1,2]\"")
  private Collection<Long> careerClassification; //경력 구분

  @Setter
  @Schema(description = "협회등록 전문분야", example = "\"[1,2]\"")
  private Collection<Long> associationRegistrationSpecialization; //협회등록 전문분야

//  추후 정렬 가능성 있어보여 주석 처리
//  @Schema(description = "사법연수 기수 구분 및 순서 ex) 1, 2, 3...50", example = "1")
//  private Integer judicialTrainingClass;  //사법연수 기수
//
//  @Schema(description = "변호사 시험기수 구분 및 순서 ex) 1, 2, 3...13", example = "1")
//  private Integer barExamClass;  //변호사 시험기수

  @Schema(description = "소속지사(강남, 춘천, 부산 등등...)", example = "1")
  private Long branchInformation;  //소속지사

  @Schema(description = "직위 분류(지사장, 부지사장 등등...)", example = "1")
  private Long commonCodeJobTitle;  //직위 분류

  //사용자 api 업무 분야만 가져와야함
  @Setter
  private ApiBackgroundDTO backgroundDTO;  // 상세 약력, 논문 및 저서, 수상실적, 인사말 통일 시킨 JSON 데이터

  @Schema(description = "입사일", example = "2024-03-26T07:35:55.587Z")
  private LocalDateTime dateOfJoining;  //입사일

  @Schema(description = "퇴사일", example = "2026-02-18T07:35:55.587Z")
  private LocalDateTime dateOfResignation;  //퇴사일

  @Schema(description = "생년월일", example = "1992-02-18T07:35:55.587Z")
  private LocalDateTime dateOfBirth;  //생년월일

  @Setter
  @Schema(description = "노출 사이트", example = "[1,2,3,4,5]")
  private Collection<Long> enabledCenter; //노출 사이트

  @Schema(description = "이미지 경로", example = "/upload_file/")
  private String imagesUrl;  //이미지 경로

  @Schema(description = "노출 여부 ENABLED : 노출, N : DISABLED", example = "ENABLED")
  @Enumerated(EnumType.STRING)
  private UseStatus useStatus;

  @Setter
  @Schema(description = "업무분야 (JSON 배열을 문자열로 처리)", example = "\"[2,3,4,5,6,8]\"")
  private Collection<Long> business;

  @Schema(description = "수동 순서", example = "1")
  @Setter
  private Long orderNumber;

  @Schema(description = "주요 구성원 활성화", example = "true")
  private boolean primaryLawyer; //주요 구성원

  public static ApiLawyerResponseDTO entityToDto(Lawyer lawyer) {
    return ApiLawyerResponseDTO.builder()
            .id(lawyer.getId())
            .name(lawyer.getName())
            .email(lawyer.getEnabledEmail())
            .career(lawyer.getCareer())
            .professionalJob(lawyer.getProfessionalJob())
            .dateOfJoining(lawyer.getDateOfJoining())
            .dateOfResignation(lawyer.getDateOfResignation())
            .dateOfBirth(lawyer.getDateOfBirth())
            .imagesUrl(lawyer.getImagesUrl())
            .useStatus(lawyer.getUseStatus())
            .orderNumber(lawyer.getOrderNumber())
            .commonCodeMembershipClassificationChildId(lawyer.getCommonCodeMembershipClassificationChildId().getId())
            .branchInformation(lawyer.getBranchInformation().getId())
            .primaryLawyer(lawyer.isPrimaryLawyer())
            .build();
  }

}
