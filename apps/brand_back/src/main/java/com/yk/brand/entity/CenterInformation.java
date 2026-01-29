package com.yk.brand.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.common.entity.BaseEntity;
import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.entity.mapping.UserMenu;
import com.yk.brand.enums.UseStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

import java.util.List;
import java.util.Set;

@Entity
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Where(clause = "deleted = false")
@SQLDelete(sql = "update center_information set deleted = true where seq = ?")
@Comment("센터 정보")
public class CenterInformation extends BaseEntity {

    @Comment("센터이름") private String centerName;

    @Comment("센터설명") private String description;

    @Comment("domain URL") private String domainLink;

    @Enumerated(EnumType.STRING)
    @Comment("상태(사용여부)") @Builder.Default
    private UseStatus status = UseStatus.ENABLED;

    @Comment("노출 순서") @Setter @Builder.Default
    private int orderNumber = 0;

    @Column(name="business_category_seq")
    @Comment("공통코드(업무분야) seq") private Long businessCategoryId;

    @Comment("삭제 여부") @Builder.Default
    private boolean deleted = false;

    @Setter
    @Comment("SNS 정보 : FOOTER")
    @OneToMany(mappedBy = "center")
    @OrderBy("orderNumber ASC")
    private Set<Sns> snsList;

    @Setter
    @Comment("센터 CI 이미지")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fileGroup_seq")
    private FileGroup CenterCiImage;

    @Comment("메뉴 목록")
    @OneToMany(mappedBy = "center")
    private List<UserMenu> userMenus;

    @Comment("카카오톡 URL")
    private String kakaoUrlLink;

    @Lob
    @Comment("SEO 정보")
    private String meta;

    /**
     * 센터 정보 업데이트
     * @param entity
     */
    @JsonIgnore
    public void toUpdateEntity(CenterInformation entity) {
        this.centerName = entity.getCenterName();
        this.status = entity.getStatus();
        this.orderNumber = entity.getOrderNumber();
        this.kakaoUrlLink = entity.getKakaoUrlLink();
        if(entity.businessCategoryId != null) this.businessCategoryId = entity.getBusinessCategoryId();
        if(entity.CenterCiImage != null) this.CenterCiImage = entity.CenterCiImage;
        this.description = entity.getDescription();
        this.domainLink = entity.getDomainLink();
        this.meta = entity.getMeta();
    }

    /* 메타 정보 업데이트 */
    public CenterInformation updateCenterMeta(String meta) {
        this.meta = meta;
        return this;
    }

}
