package com.yk.brand.web.controller.admin.lawyer.dto;


import com.yk.brand.entity.Lawyer;
import com.yk.brand.enums.Center;
import com.yk.brand.enums.TraineeType;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.hibernate.annotations.Comment;

import java.time.LocalDateTime;
import java.util.List;

@Builder
@AllArgsConstructor
@NoArgsConstructor( access = AccessLevel.PROTECTED)
@Getter
@Setter
@ToString
public class LawyerUpadteDTO {

  @NotBlank
//  @Size(min = 1, max = 20, message = "1~20 사이로 입력해주세요")
  @Schema(description = "변호사 이름 ex) 양동학, 허홍만, 변광호", example = "양동학")
  private String name;  //이름

  @Schema(description = "변호사 영문명 ex) DongHak Yang, HongMan Ho, GuangHo Byeon", example = "DongHak Yang")
  private String enName; //영문명

  @Schema(description = "구성원 구분 부모", example = "1")
  private Long commonCodeMembershipClassificationParentId; //구성원 구분 1뎁스

  @Schema(description = "구성원 구분 자식", example = "2")
  private Long commonCodeMembershipClassificationChildId;   //구성원 구분 (2뎁스 값을 저장 이유: 2뎁스 데이터에 부모 뎁스 값을 가지고 있음)

  @Schema(description = "수습 기간", example = "TRAINEE")
  private TraineeType trainee; //수습 기간

  @Schema(description = "경력", example = "형사20년")
  private String career; //경력

  @Schema(description = "대표 전문 직무", example = "팀장직")
  private String professionalJob; //대표 전문 직무

  @Schema(description = "경력 구분", example = "\"[1,2]\"")
  private List<Long> careerClassification; //경력 구분

  @Schema(description = "협회등록 전문분야", example = "\"[1,2]\"")
  private List<Long> associationRegistrationSpecialization; //협회등록 전문분야

  @Schema(description = "사법연수 기수 구분 및 순서 ex) 1, 2, 3...50", example = "1")
  private Integer judicialTrainingClass;  //사법연수 기수

  @Schema(description = "변호사 시험기수 구분 및 순서 ex) 1, 2, 3...13", example = "1")
  private Integer barExamClass;  //변호사 시험기수

  @Schema(description = "이메일", example = "no_data@gmail.com")
  private String email;  //이메일

  @Schema(description = "이메일 사용여부", example = "ENABLED")
  @Enumerated(EnumType.STRING)
  private UseStatus emailUseStatus;

  @Schema(description = "소속지사(강남, 춘천, 부산 등등...)", example = "1")
  private Long branchInformation;  //소속지사

  @Schema(description = "직위 분류(지사장, 부지사장 등등...)", example = "1")
  private Long commonCodeJobTitle;  //직위 분류

  @Comment("직위 공개 여부 ENABLED : 공개, DISABLED : 비공개")
  @Enumerated(EnumType.STRING)
  private UseStatus jobTitleUseStatus;

  private BackgroundDTO backgroundDTO;  // 상세 약력, 논문 및 저서, 수상실적, 인사말 통일 시킨 JSON 데이터

  @Schema(description = "입사일", example = "2024-03-26T07:35:55.587Z")
  private LocalDateTime dateOfJoining;  //입사일

  @Schema(description = "퇴사일", example = "2026-02-18T07:35:55.587Z")
  private LocalDateTime dateOfResignation;  //퇴사일

  @Schema(description = "생년월일", example = "1992-02-18T07:35:55.587Z")
  private LocalDateTime dateOfBirth;  //생년월일

  @Schema(description = "채용신고일", example = "1992-02-18T07:35:55.587Z")
  private LocalDateTime employmentReportDate; //채용신고일

  @Schema(description = "노출 사이트", example = "\"[1,2]\"")
  private List<Long> enabledCenter;

  @Schema(description = "이미지 경로", example = "/upload_file/")
  private String imagesUrl;  //이미지 경로

  @Schema(description = "이미지명", example = "이미지.png")
  private String imagesName;  //이미지명

  @Schema(description = "노출 여부 ENABLED : 노출, N : DISABLED", example = "ENABLED")
  @Enumerated(EnumType.STRING)
  private UseStatus useStatus;

  @Schema(description = "업무분야 (JSON 배열을 문자열로 처리)", example = "\"[2,3,4,5,6,8]\"")
  private List<Long> business; // 배열 대신 문자열로 처리

//  @Schema(description = "수동 순서", example = "1")
//  private Long orderNumber;

  @Schema(description = "주요 구성원 활성화", example = "true")
  private boolean primaryLawyer; //주요 구성원

  public Lawyer createEntity() {
    return Lawyer.builder()
            .name(name)
            .enName(enName)
            .trainee(trainee)
            .career(career)
            .professionalJob(professionalJob)
            .careerClassification(careerClassification.toString())
            .associationRegistrationSpecialization(associationRegistrationSpecialization.toString())
            .judicialTrainingClass(judicialTrainingClass)
            .barExamClass(barExamClass)
            .email(email)
            .emailUseStatus(emailUseStatus)
            .jobTitleUseStatus(jobTitleUseStatus)
            .dateOfJoining(dateOfJoining)
            .dateOfResignation(dateOfResignation)
            .dateOfBirth(dateOfBirth)
            .employmentReportDate(employmentReportDate)
            .enabledCenter(enabledCenter.toString())
            .imagesUrl(imagesUrl)
            .imagesName(imagesName)
            .useStatus(useStatus)
            .business(business.toString())
//            .orderNumber(orderNumber)
            .primaryLawyer(primaryLawyer)
            .build();
  }
}
