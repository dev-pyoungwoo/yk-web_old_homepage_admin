package com.yk.brand.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.common.utils.sort.Orderable;
import com.yk.brand.embedded.Address;
import com.yk.brand.common.entity.BaseEntity;
import com.yk.brand.enums.RegionCode;
import com.yk.brand.enums.UseStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

@Entity
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@ToString(callSuper = true)
@Where(clause = "deleted = false")
@SQLDelete(sql = "update branch_information set deleted = true where seq = ?")
public class BranchInformation extends BaseEntity implements Orderable {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Comment("지역 코드")
    private RegionCode regionCode;

    @Column(length = 50, nullable = false)
    @Comment("지사명")
    private String branchName;

    @Column(length = 50)
    @Comment("연락처")
    private String telephoneNumber;

    // 주소
    @Embedded
    private Address address;

    @Enumerated(EnumType.STRING)
    @Comment("상태(사용여부)")
    @Builder.Default
    private UseStatus status = UseStatus.ENABLED;

    @Setter
    @Comment("노출 순서")
    @Builder.Default
    private int orderNumber = 0;

    @Comment("삭제 여부")
    @Builder.Default
    private boolean deleted = false;

    @Setter
    @Comment("약도 이미지")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "location_map_image")
    private FileGroup locationMapImage;

    @Setter
    @Comment("분사무소 소개 이미지")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "branch_intro_image")
    private FileGroup branchIntroImage;

    @Comment("외부 연결 url ( 임시 - 추후 폐기 )")
    private String tempUrl;

    /**
     * 지사 정보 업데이트
     * @param entity :: UPDATE DATA
     */
    @JsonIgnore
    public void toUpdateEntity(BranchInformation entity) {
        this.regionCode = entity.getRegionCode();
        this.branchName = entity.getBranchName();
        this.telephoneNumber = entity.getTelephoneNumber();
        this.address = entity.getAddress();
        this.orderNumber = entity.getOrderNumber();
        this.status = entity.getStatus();
    }

}