package com.yk.brand.web.controller.api.board.export;

import com.yk.brand.entity.Lawyer;
import com.yk.brand.enums.TraineeType;
import com.yk.brand.enums.UseStatus;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import net.minidev.json.annotate.JsonIgnore;
import org.hibernate.annotations.Comment;

import java.util.Collection;
import java.util.List;
import java.util.function.Function;

@Builder
@Getter
@Setter
public class ApiBoardJsonLawyerDto {

    private Long id;
    @Comment("이름") private String name; //이름
    @Comment("영문") private String enName; //영문명
    @Comment("구성원 구분 공통 코드 자식") private ApiSimpleCommonCodeDto commonCodeMembershipClassificationChild;  //공통코드

    @JsonIgnore
    @Comment("수습 여부") private TraineeType trainee; //수습 기간
    @Comment("경력") private String career; //경력
    @Comment("대표 전문 직무") private String professionalJob; //대표 전문 직무
    @Comment("경력 구분") private List<ApiSimpleCommonCodeDto> careerClassification; //경력 구분
    @Comment("협회등록 전문분야") private List<ApiSimpleCommonCodeDto> associationRegistrationSpecialization;
    @Comment("이메일") private String email;  //이메일

    @JsonIgnore
    @Comment("이메일 공개 여부 ENABLED : 공개, DISABLED : 비공개") private UseStatus emailUseStatus;
    @Comment("직위 분류") private ApiSimpleCommonCodeDto commonCodeJobTitle; // 직위 분류

    @JsonIgnore
    @Comment("직위 공개 여부 ENABLED : 공개, DISABLED : 비공개") private UseStatus jobTitleUseStatus;
    private String imagesUrl;  //이미지 경로
    @Comment("순서") private Long orderNumber;  //순서
    @Comment("주요 구성원") private boolean primaryLawyer; //주요 구성원
    private boolean active;

    public static List<ApiBoardJsonLawyerDto> dto(Collection<Lawyer> lawyers, Function<String, List<ApiSimpleCommonCodeDto>> function) {
        return lawyers.stream().map(lawyer -> ApiBoardJsonLawyerDto.dto(lawyer, function)).toList();
    }

    public static ApiBoardJsonLawyerDto dto(Lawyer lawyer, Function<String, List<ApiSimpleCommonCodeDto>> function) {

        return ApiBoardJsonLawyerDto.builder()
                .id(lawyer.getId())
                .name(lawyer.getName())
                .enName(lawyer.getEnName())
                .commonCodeMembershipClassificationChild(ApiSimpleCommonCodeDto.entityToDto(lawyer.getCommonCodeMembershipClassificationChildId()))
                .trainee(lawyer.getTrainee())
                .career(lawyer.getCareer())
                .professionalJob(lawyer.getProfessionalJob())
                .careerClassification(function.apply(lawyer.getCareerClassification()))
                .associationRegistrationSpecialization(function.apply(lawyer.getAssociationRegistrationSpecialization()))
                .email(lawyer.getEmail())
                .emailUseStatus(lawyer.getEmailUseStatus())
                .commonCodeJobTitle(ApiSimpleCommonCodeDto.entityToDto(lawyer.getCommonCodeJobTitle()))
                .jobTitleUseStatus(lawyer.getJobTitleUseStatus())
                .imagesUrl(lawyer.getImagesUrl())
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
