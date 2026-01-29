package com.yk.brand.entity;

import com.yk.brand.common.entity.BaseEntity;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.entity.mapping.UserMenu;
import com.yk.brand.enums.*;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;

@Entity
@Getter
@ToString( callSuper = true, exclude = {"userMenu", "businessParentId", "businessChildId", "board", })
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Counseling extends BaseEntity {

    @Comment("상담 페이지 타입(페이지별 상담, 1:1 상담")
    @Enumerated(EnumType.STRING)
    private CounselingPageType counselingPageType;

    @Comment("지역")
    @Enumerated(EnumType.STRING)
    private RegionCode regionCode; //지역

    @Comment("상담 타입")
    @Enumerated(EnumType.STRING)
    private CounselingType counselingType; //상담 타입 ex) 1:1상담, 화상 상담, 전화 상담 등등

    @Comment("상담 상태")
    @Enumerated(EnumType.STRING)
    @Setter
    @Builder.Default
    private CounselingStatus counselingStatus = CounselingStatus.PENDING; //상담 상태 ex) 대기중, 예약완료, 부재 등등

    @Comment("사용자 메뉴 아이디")
    @ManyToOne
    @Setter
    private UserMenu userMenu;

    @Comment("이름")
    private String name;

    @Comment("내용")
    private String content;

    @Comment("전화번호")
    private String phone;

    @Comment("상담분야(업무분야 1차)")
    @ManyToOne
    @Setter
    private CommonCode businessParentId;

    @Comment("상담분야(업무분야 2차")
    @ManyToOne
    @Setter
    private CommonCode businessChildId;

    @Comment("게시판 상세")
    @ManyToOne
    @Setter
    private Board board;

    @Comment("개인정보 보호 동의")
    private String privacy;

    @Comment("문의페이지")
    private String url;

    @Comment("문의 코드")
    private String code;

    @Comment("유입경로")
    private String inflowPath;

    @Comment("결제금액")
    private Long price;

    @Comment("상담사")
    private String counselorName;

    @Lob
    @Column(columnDefinition = "TEXT")
    @Comment("메모")
    @Setter
    private String memo;

    @Comment("삭제 여부 true : 삭제, false : 미삭제")
    private boolean deleted;

    public Counseling toUpdate(Counseling counseling) {
        this.counselingStatus = counseling.getCounselingStatus();
        this.memo = counseling.getMemo();
        return this;
    }

    public Counseling stateUpdate(CounselingType counselingType, RegionCode regionCode, CounselingStatus counselingStatus, String inflowPath, String counselorName, String memo) {
        this.counselingType = counselingType;
        this.regionCode = regionCode;
        this.counselingStatus = counselingStatus;
        this.inflowPath = inflowPath;
        this.counselorName = counselorName;
        this.memo = memo;
        return this;
    }
}
