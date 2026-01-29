package com.yk.brand.web.controller.admin.center.website_information.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.WebsiteInformation;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 웹사이트 정보 INSERT 전용 DTO
 */
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class WebsiteInformationUpdateDTO {

    @Schema(description = "제목", example = "웹사이트 제목.")
    private String title;

    @Schema(description = "전화번호(대표번호)", example = "01012341234")
    @Pattern(
            regexp = "^(\\d{2,4}-?\\d{3,4}-?\\d{4}|\\d{4}-?\\d{4})$",
            message = "유효한 전화번호를 입력하세요"
    )
    private String mainPhone;

    @Pattern(
            regexp = "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
            message = "유효한 이메일 주소를 입력하세요"
    )
    @Schema(description ="이메일", example = "test@gmail.com")
    private String email;

    @Schema(description ="설명", example = "브랜드 사이트 상세 설명")
    private String description;

    @Schema(description ="카카오톡 주소", example = "https://pf.kakao.com/_xfZNgG")
    private String kakaoUrl;

    @Schema(description = "이용약관")
    private String termsOfService;

    @Schema(description = "개인정보처리방침")
    private String privacyPolicy;

    @Schema(description = "면책공고")
    private String legalDisclaimer;

    @Schema(description = "이메일무단수집거부")
    private String emailNoCollectionAgreement;

    @Schema(description = "대표 변호사(변호사 seq)")
    private Long representativeLawyerId;

    @Schema(description = "광고책임 변호사(변호사 seq)")
    private Long adResponsibleLawyerId;

    @Schema(description = "상태(노출여부)" ,example = "ENABLED")
    private UseStatus status;

    /**
     * DTO TO ENTITY
     * @return WebsiteInformation
     */
    @JsonIgnore
    public WebsiteInformation toEntity() {
        return WebsiteInformation.builder()
                .title(title)
                .mainPhone(mainPhone)
                .email(email)
                .kakaoUrl(kakaoUrl)
                .description(description)
                .termsOfService(termsOfService)
                .privacyPolicy(privacyPolicy)
                .legalDisclaimer(legalDisclaimer)
                .emailNoCollectionAgreement(emailNoCollectionAgreement)
                .status(status)
                .build();
    }
}
