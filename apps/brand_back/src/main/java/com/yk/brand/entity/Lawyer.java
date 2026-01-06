package com.yk.brand.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.common.entity.BaseEntity;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.entity.mapping.LawyerCenterMapping;
import com.yk.brand.enums.TraineeType;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@ToString( callSuper = true, exclude = {"branchInformation", "background", "lawyerCenterMapping"})
@Builder
@AllArgsConstructor
@NoArgsConstructor
@SQLDelete(sql = "update lawyer set deleted = true, order_number = null where seq = ?")
@Where(clause = "deleted = false")
/*
  변호사 정보(구성원)
 */
public class
Lawyer extends BaseEntity {

  @Comment("이름")
  private String name; //이름

  @Comment("영문")
  private String enName; //영문명

  @ManyToOne(fetch = FetchType.LAZY)
  @Comment("구성원 구분 공통 코드 부모")
  @Setter
  private CommonCode commonCodeMembershipClassificationParentId;  //공통코드

  @ManyToOne(fetch = FetchType.LAZY)
  @Comment("구성원 구분 공통 코드 자식")
  @Setter
  private CommonCode commonCodeMembershipClassificationChildId;   //구성원 구분 (2뎁스 값을 저장 이유: 2뎁스 데이터에 부모 뎁스 값을 가지고 있음)

  @Comment("수습 여부")
  @Enumerated(EnumType.STRING)
  private TraineeType trainee; //수습 기간
  
  @Comment("경력")
  private String career; //경력

  @Comment("대표 전문 직무")
  private String professionalJob; //대표 전문 직무

  @Comment("경력 구분")
  @Lob
  private String careerClassification; //경력 구분

  @Comment("협회등록 전문분야")
  @Lob
  private String associationRegistrationSpecialization;

  @Comment("사법연수 기수")
  private int judicialTrainingClass;  //사법연수 기수

  @Comment("변호사 시험기수")
  private int barExamClass;  //변호사 시험기수

  @Comment("이메일")
  private String email;  //이메일

  @Comment("이메일 공개 여부 ENABLED : 공개, DISABLED : 비공개")
  @Enumerated(EnumType.STRING)
  private UseStatus emailUseStatus;

  @Comment("소속지사")
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "branchInformation_seq")
  @Setter
  private BranchInformation branchInformation;  //소속지사

  @ManyToOne(fetch = FetchType.LAZY)
  @Comment("직위 분류")
  @Setter
  private CommonCode commonCodeJobTitle; // 직위 분류

  @Comment("직위 공개 여부 ENABLED : 공개, DISABLED : 비공개")
  @Enumerated(EnumType.STRING)
  private UseStatus jobTitleUseStatus;

  @Column(columnDefinition = "JSON")
  @Comment("인사말 요약, 세부 내용, 학력, 경력, 주요업무 실적, 논문 및 저서, 수상 실적, 자격 취득, v업무분야 통일 시킨 JSON 데이터")
  @Setter
  private String background;  // 인사말 요약, 세부 내용, 학력, 경력, 주요업무 실적, 논문 및 저서, 수상 실적, 자격 취득, v업무분야 통일 시킨 JSON 데이터

  @Comment("입사일")
  private LocalDateTime dateOfJoining;  //입사일

  @Comment("퇴사일")
  private LocalDateTime dateOfResignation;  //퇴사일

  @Comment("생년월일")
  private LocalDateTime dateOfBirth;  //생년월일

  @Comment("채용신고일")
  private LocalDateTime employmentReportDate; //채용신고일

//TODO 일단 배열 처리 추후 MappingTable로 변경 필요
  @Comment("노출 사이트")
  @OneToMany(mappedBy = "lawyer", fetch = FetchType.LAZY)
  @Setter
  private List<LawyerCenterMapping> lawyerCenterMapping = new ArrayList<>(); //노출 사이트

  //TODO 일단 배열 처리 추후 MappingTable로 변경 필요
  @Comment("노출 사이트")
  @Lob
  private String enabledCenter; //노출 사이트

  @Comment("이미지 경로")
  @Setter
  private String imagesUrl;  //이미지 경로

  @Comment("이미지명")
  @Setter
  private String imagesName;  //이미지명

  @Comment("노출 여부 ENABLED : 노출, DISABLED : 미노출")
  @Enumerated(EnumType.STRING)
  private UseStatus useStatus;

  @Comment("삭제 여부 true : 삭제, false : 미삭제")
  private boolean deleted;

  // 문자열로 저장되는 JSON 데이터
  @Schema(description = "업무분야 (JSON 배열을 문자열로 처리)", example = "\"[2,3,4,5,6,8]\"")
  private String business; // 배열 대신 문자열로 처리

  @Comment("순서")
  @Setter
  private Long orderNumber;  //순서

  @Comment("주요 구성원")
  @Setter
  private boolean primaryLawyer; //주요 구성원

  public String getEnabledEmail() {
    return this.emailUseStatus == UseStatus.ENABLED ? this.email : "";
  }

  /* 구성원 사용(활성화)여부 */
  public boolean isActive(LocalDateTime now) {
    return this.useStatus == UseStatus.ENABLED
            && (this.dateOfResignation == null
            || this.dateOfResignation.isAfter(now));
  }

  public boolean isActive() {
    return isActive(LocalDateTime.now(ZoneId.of("Asia/Seoul")));
  }

  @JsonIgnore
  public void toUpdateEntity(Lawyer updateDtoEntity) {
    this.name = updateDtoEntity.getName();
    this.enName = updateDtoEntity.getEnName();
    this.commonCodeMembershipClassificationParentId = updateDtoEntity.getCommonCodeMembershipClassificationParentId();
    this.commonCodeMembershipClassificationChildId = updateDtoEntity.getCommonCodeMembershipClassificationChildId();
    this.trainee = updateDtoEntity.getTrainee();
    this.career = updateDtoEntity.getCareer();
    this.professionalJob = updateDtoEntity.getProfessionalJob();
    this.careerClassification = updateDtoEntity.getCareerClassification();
    this.associationRegistrationSpecialization = updateDtoEntity.getAssociationRegistrationSpecialization();
    this.judicialTrainingClass = updateDtoEntity.getJudicialTrainingClass();
    this.barExamClass = updateDtoEntity.getBarExamClass();
    this.email = updateDtoEntity.getEmail();
    this.emailUseStatus = updateDtoEntity.getEmailUseStatus();
    this.branchInformation = updateDtoEntity.getBranchInformation();
    this.commonCodeJobTitle = updateDtoEntity.getCommonCodeJobTitle();
    this.jobTitleUseStatus = updateDtoEntity.getJobTitleUseStatus();
    this.background = updateDtoEntity.getBackground();
    this.dateOfJoining = updateDtoEntity.getDateOfJoining();
    this.dateOfResignation = updateDtoEntity.getDateOfResignation();
    this.dateOfBirth = updateDtoEntity.getDateOfBirth();
    this.enabledCenter = updateDtoEntity.getEnabledCenter();
    this.imagesUrl = updateDtoEntity.getImagesUrl();
    this.imagesName = updateDtoEntity.getImagesName();
    this.useStatus = updateDtoEntity.getUseStatus();
    this.business = updateDtoEntity.getBusiness();
//    this.orderNumber = updateDtoEntity.getOrderNumber();
    this.primaryLawyer = updateDtoEntity.isPrimaryLawyer();
    this.employmentReportDate = updateDtoEntity.getEmploymentReportDate();
  }
}
