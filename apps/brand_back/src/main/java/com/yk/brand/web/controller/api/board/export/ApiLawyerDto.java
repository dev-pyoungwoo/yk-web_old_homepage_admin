package com.yk.brand.web.controller.api.board.export;

import com.yk.brand.entity.Lawyer;
import com.yk.brand.enums.TraineeType;
import com.yk.brand.enums.UseStatus;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.Comment;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

@Builder
@Getter
@Setter
public class ApiLawyerDto {

    @Comment("이름") private String name; //이름
    @Comment("영문") private String enName; //영문명
    @Comment("구성원 구분 공통 코드 자식") private ApiSimpleCommonCodeDto commonCodeMembershipClassificationChild;  //공통코드
    @Comment("수습 여부") private TraineeType trainee; //수습 기간
    @Comment("경력") private String career; //경력
    @Comment("대표 전문 직무") private String professionalJob; //대표 전문 직무
    @Comment("경력 구분") private String careerClassification; //경력 구분
    @Comment("협회등록 전문분야") private String associationRegistrationSpecialization;
    @Comment("사법연수 기수") private int judicialTrainingClass;  //사법연수 기수
    @Comment("변호사 시험기수") private int barExamClass;  //변호사 시험기수
    @Comment("이메일") private String email;  //이메일
    @Comment("이메일 공개 여부 ENABLED : 공개, DISABLED : 비공개") private UseStatus emailUseStatus;
    @Comment("직위 분류") private ApiSimpleCommonCodeDto commonCodeJobTitle; // 직위 분류
    @Comment("직위 공개 여부 ENABLED : 공개, DISABLED : 비공개") private UseStatus jobTitleUseStatus;
    private String greetingJsonString;  // 인사말 요약, 세부 내용, 학력, 경력, 주요업무 실적, 논문 및 저서, 수상 실적, 자격 취득, v업무분야 통일 시킨 JSON 데이터
    @Comment("입사일") private LocalDateTime dateOfJoining;  //입사일
    @Comment("퇴사일") private LocalDateTime dateOfResignation;  //퇴사일
    @Comment("생년월일") private LocalDateTime dateOfBirth;  //생년월일
    @Comment("채용신고일") private LocalDateTime employmentReportDate; //채용신고일
    private String imagesUrl;  //이미지 경로
    @Comment("이미지명") private String imagesName;  //이미지명
    @Comment("순서") private Long orderNumber;  //순서
    @Comment("주요 구성원") private boolean primaryLawyer; //주요 구성원
    private boolean active;

    public static List<ApiLawyerDto> dto(Collection<Lawyer> lawyers) {
        return lawyers.stream().map(ApiLawyerDto::dto).toList();
    }

    public static ApiLawyerDto dto(Lawyer lawyer) {

        return ApiLawyerDto.builder()
                .name(lawyer.getName())
                .enName(lawyer.getEnName())
                .commonCodeMembershipClassificationChild(ApiSimpleCommonCodeDto.entityToDto(lawyer.getCommonCodeMembershipClassificationChildId()))
                .trainee(lawyer.getTrainee())
                .career(lawyer.getCareer())
                .professionalJob(lawyer.getProfessionalJob())
                .careerClassification(lawyer.getCareerClassification())
                .associationRegistrationSpecialization(lawyer.getAssociationRegistrationSpecialization())
                .judicialTrainingClass(lawyer.getJudicialTrainingClass())
                .barExamClass(lawyer.getBarExamClass())
                .email(lawyer.getEmail())
                .emailUseStatus(lawyer.getEmailUseStatus())
                .commonCodeJobTitle(ApiSimpleCommonCodeDto.entityToDto(lawyer.getCommonCodeJobTitle()))
                .jobTitleUseStatus(lawyer.getJobTitleUseStatus())
                .greetingJsonString(lawyer.getBackground())
                .dateOfJoining(lawyer.getDateOfJoining())
                .dateOfResignation(lawyer.getDateOfResignation())
                .dateOfBirth(lawyer.getDateOfBirth())
                .employmentReportDate(lawyer.getEmploymentReportDate())
                .imagesUrl(lawyer.getImagesUrl())
                .imagesName(lawyer.getImagesName())
                .orderNumber(lawyer.getOrderNumber())
                .primaryLawyer(lawyer.isPrimaryLawyer())
                .active(lawyer.isActive())
                .build();
    }

    public boolean getTrainee() {
        return TraineeType.TRAINEE.equals(trainee);
    }
    
    public boolean getEmailActive() {
        return UseStatus.ENABLED.equals(emailUseStatus);
    }

    public boolean getJobTitleActive() {
        return UseStatus.ENABLED.equals(jobTitleUseStatus);
    }
}
