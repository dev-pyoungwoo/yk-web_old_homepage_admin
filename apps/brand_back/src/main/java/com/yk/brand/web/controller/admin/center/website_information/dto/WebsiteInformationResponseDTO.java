package com.yk.brand.web.controller.admin.center.website_information.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.WebsiteInformation;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class WebsiteInformationResponseDTO {

    private Long id;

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

    @Setter
    @Schema(description = "대표 변호사(변호사 seq)")
    private Long representativeLawyerId;

    @Setter
    @Schema(description = "대표 변호사 이름")
    private String representativeLawyerName;

    @Setter
    @Schema(description = "광고책임 변호사(변호사 seq)")
    private Long adResponsibleLawyerId;

    @Setter
    @Schema(description = "광고책임 변호사 이름")
    private String adResponsibleLawyerName;

    @Schema(description = "생성일자" ,example = "2025-03-23 00:00")
    private LocalDateTime createdAt;

    @Schema(description = "생성자" ,example = "1")
    private Long createId;

    @Schema(description = "수정일자" ,example = "2025-03-23 00:00")
    private LocalDateTime updatedAt;

    @Schema(description = "수정자" ,example = "1")
    private Long updateId;

    @Schema(description = "상태(노출여부)" ,example = "ENABLED")
    private UseStatus status;

    /**
     * ENTITY TO DTO :: Response 객체
     * @param websiteInformation :: website 정보
     */
    @JsonIgnore
    public static WebsiteInformationResponseDTO toDTO(WebsiteInformation websiteInformation) {
        return WebsiteInformationResponseDTO.builder()
                .id(websiteInformation.getId())
                .title(websiteInformation.getTitle())
                .mainPhone(websiteInformation.getMainPhone())
                .email(websiteInformation.getEmail())
                .kakaoUrl(websiteInformation.getKakaoUrl())
                .description(websiteInformation.getDescription())
                .termsOfService(websiteInformation.getTermsOfService())
                .privacyPolicy(websiteInformation.getPrivacyPolicy())
                .legalDisclaimer(websiteInformation.getLegalDisclaimer())
                .emailNoCollectionAgreement(websiteInformation.getEmailNoCollectionAgreement())
                .createdAt(websiteInformation.getCreatedAt())
                .createId(websiteInformation.getCreateId())
                .updatedAt(websiteInformation.getUpdatedAt())
                .updateId(websiteInformation.getUpdateId())
                .status(websiteInformation.getStatus())
                .build();
    }

}
