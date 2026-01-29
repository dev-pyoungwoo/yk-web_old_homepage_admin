package com.yk.brand.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.common.entity.BaseEntity;
import com.yk.brand.enums.UseStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

@Getter
@Entity
@Builder
@AllArgsConstructor
@NoArgsConstructor
@ToString(callSuper = true)
@Where(clause = "deleted = false")
@SQLDelete(sql = "update website_information set deleted = true where seq = ?")
public class WebsiteInformation extends BaseEntity {

    @Comment("홈페이지 제목")
    private String title;

    @Comment("홈페이지 설명")
    private String description;

    @Comment("전화번호(대표번호)")
    private String mainPhone;

    @Comment("카카오톡 주소")
    private String kakaoUrl;

    @Comment("이메일")
    private String email;

    @Column(columnDefinition = "TEXT") @Comment("이용약관")
    private String termsOfService;

    @Column(columnDefinition = "TEXT") @Comment("개인정보처리방침")
    private String privacyPolicy;

    @Column(columnDefinition = "TEXT") @Comment("면책공고")
    private String legalDisclaimer;

    @Column(columnDefinition = "TEXT") @Comment("이메일무단수집거부")
    private String emailNoCollectionAgreement;

    @Setter
    @Comment("대표 변호사(변호사 seq)")
    @ManyToOne(fetch = FetchType.LAZY)
    private Lawyer representativeLawyerId;

    @Setter
    @Comment("광고책임 변호사(변호사 seq)")
    @ManyToOne(fetch = FetchType.LAZY)
    private Lawyer adResponsibleLawyerId;

    @Builder.Default
    @Comment("삭제 여부")
    private boolean deleted = false;

    @Comment("노출 여부")
    @Builder.Default
    @Enumerated(EnumType.STRING)
    private UseStatus status = UseStatus.DISABLED;

    @Comment("핵심가치 JSON")
    @Column(columnDefinition = "longtext")
    private String companyCoreValues;

    /**
     * 웹사이트 정보 수정
     * @param entity    :: 업데이트 정보
     */
    @JsonIgnore
    public void updateEntity(WebsiteInformation entity) {
        this.title = entity.getTitle();
        this.mainPhone = entity.getMainPhone();
        this.email = entity.getEmail();
        this.kakaoUrl = entity.getKakaoUrl();
        if(entity.getRepresentativeLawyerId() != null) this.representativeLawyerId = entity.getRepresentativeLawyerId();
        if(entity.getAdResponsibleLawyerId() != null) this.adResponsibleLawyerId = entity.getAdResponsibleLawyerId();
        this.description = entity.getDescription();
        this.termsOfService = entity.getTermsOfService();
        this.privacyPolicy = entity.getPrivacyPolicy();
        this.legalDisclaimer = entity.getLegalDisclaimer();
        this.emailNoCollectionAgreement = entity.getEmailNoCollectionAgreement();
        this.status = entity.getStatus();
        this.companyCoreValues = entity.getCompanyCoreValues();
    }

}