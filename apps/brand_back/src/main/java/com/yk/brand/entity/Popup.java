package com.yk.brand.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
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
@Builder
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
@Where(clause = "deleted = false")
@SQLDelete(sql = "update popup set deleted = true where seq = ?")
@ToString(callSuper = true, exclude = {"center"})
@Comment("팝업 이미지")
public class Popup extends BaseEntity implements Orderable {

    @Comment("제목")
    @Column(length = 200)
    private String title;

    @Comment("센터 정보") @Setter
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "center_seq")
    private CenterInformation center;

    @Comment("노출 시작일시")
    private OffsetDateTime startAt;

    @Comment("노출 종료일시")
    private OffsetDateTime endAt;

    @Comment("하이퍼링크")
    @Column(columnDefinition = "TEXT")
    private String urlLink;

    @Setter
    @Comment("업로드 이미지 : 파일 그룹 seq")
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
    @Comment("순서")
    private int orderNumber;

    public boolean isWithinPeriod() {
        OffsetDateTime now = OffsetDateTime.now();

        if (this.startAt == null || this.endAt == null) {
            return true;
        }

        return !now.isBefore(this.startAt) && !now.isAfter(this.endAt);
    }

    /**
     * 팝업 배너 업데이트
     * @param entity
     */
    @JsonIgnore
    public void toUpdateEntity(Popup entity) {
        this.title = entity.getTitle();
        this.startAt = entity.getStartAt();
        this.endAt = entity.getEndAt();
        this.urlLink = entity.getUrlLink();
        if (entity.getThumbnail() != null) this.thumbnail = entity.getThumbnail();
        this.status = entity.getStatus();
        this.orderNumber = entity.getOrderNumber();
    }
}
