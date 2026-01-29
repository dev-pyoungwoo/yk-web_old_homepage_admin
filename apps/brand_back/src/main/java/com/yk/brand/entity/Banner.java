package com.yk.brand.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.app.banner.enums.BannerType;
import com.yk.brand.common.entity.BaseEntity;
import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.common.utils.sort.Orderable;
import com.yk.brand.enums.UseStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

import java.time.OffsetDateTime;

@Entity
@Getter
@ToString
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Where(clause = "deleted = false")
@SQLDelete(sql = "update banner set deleted = true where seq = ?")
@Comment("배너 이미지")
public class Banner extends BaseEntity implements Orderable {

    @Comment("제목")
    @Column(length = 200)
    private String title;

    @Setter
    @Comment("센터 정보")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "center_seq")
    private CenterInformation center;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Comment("FOOTER_STRIP : 하단 띠 배너 / BOARD : 게시판 배너")
    private BannerType bannerType = BannerType.FOOTER_STRIP;

    @Comment("노출 시작일시")
    private OffsetDateTime startAt;

    @Comment("노출 종료일시")
    private OffsetDateTime endAt;

    @Comment("하이퍼링크")
    @Column(columnDefinition = "TEXT")
    private String urlLink;

    @Setter
    @Comment("업로드 이미지")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "file_group_seq")
    private FileGroup thumbnail;

    @Builder.Default
    @Comment("상태(사용여부)")
    @Enumerated(EnumType.STRING)
    private UseStatus status = UseStatus.ENABLED;

    @Builder.Default
    @Comment("삭제 여부")
    private boolean deleted = false;

    @Setter
    @Comment("노출 순서")
    private int orderNumber;

    /**
     * 배너 이미지 업데이트
     * @param entity : 더티 체킹 대상
     */
    @JsonIgnore
    public void toUpdateEntity(Banner entity) {
        this.title = entity.getTitle();
        this.startAt = entity.getStartAt();
        this.endAt = entity.getEndAt();
        this.urlLink = entity.getUrlLink();
        this.status = entity.getStatus();
        this.orderNumber = entity.getOrderNumber();
        this.bannerType = entity.getBannerType();
    }

    public boolean isWithinPeriod() {
        OffsetDateTime now = OffsetDateTime.now();

        if (this.startAt == null || this.endAt == null) {
            return true;
        }

        return !now.isBefore(this.startAt) && !now.isAfter(this.endAt);
    }

}
