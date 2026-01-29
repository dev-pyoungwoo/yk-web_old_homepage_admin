package com.yk.brand.web.controller.api.center.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.common.entity.BaseEntity;
import com.yk.brand.entity.WebsiteInformation;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;
import java.util.Optional;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiWebsiteInformationResponseDTO {

    @Schema(description = "제목", example = "웹사이트 제목.")
    private String title;

    @Schema(description = "전화번호(대표번호)", example = "01012341234")
    private String mainPhone;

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

    @Schema(description = "생성일자" ,example = "2025-03-23 00:00")
    private LocalDateTime createdAt;

    @Setter
    @Schema(description = "대표 변호사(변호사 seq)")
    private Long representativeLawyerId;

    @Setter
    @Schema(description = "광고책임 변호사(변호사 seq)")
    private Long adResponsibleLawyerId;

    @Schema(description = "회사소개 - 핵심가치")
    private String companyCoreValues;

    /**
     * ENTITY TO DTO
     * @param websiteInformation :: 사이트정보(공통)
     */
    @JsonIgnore
    public static ApiWebsiteInformationResponseDTO toDTO(WebsiteInformation websiteInformation) {
        /* 대표변호사 */
        Long representativeLawyerId = Optional.ofNullable(websiteInformation.getRepresentativeLawyerId())
                .map(BaseEntity::getId)
                .orElse(null);

        /* 광고 책임 변호사 */
        Long adResponsibleLawyerId = Optional.ofNullable(websiteInformation.getAdResponsibleLawyerId())
                .map(BaseEntity::getId)
                .orElse(null);

        return ApiWebsiteInformationResponseDTO.builder()
                .title(websiteInformation.getTitle())
                .mainPhone(websiteInformation.getMainPhone())
                .email(websiteInformation.getEmail())
                .description(websiteInformation.getDescription())
                .kakaoUrl(websiteInformation.getKakaoUrl())
                .termsOfService(websiteInformation.getTermsOfService())
                .privacyPolicy(websiteInformation.getPrivacyPolicy())
                .legalDisclaimer(websiteInformation.getLegalDisclaimer())
                .emailNoCollectionAgreement(websiteInformation.getEmailNoCollectionAgreement())
                .representativeLawyerId(representativeLawyerId)
                .adResponsibleLawyerId(adResponsibleLawyerId)
                .createdAt(websiteInformation.getCreatedAt())
                .companyCoreValues(websiteInformation.getCompanyCoreValues())
                .build();
    }

}
