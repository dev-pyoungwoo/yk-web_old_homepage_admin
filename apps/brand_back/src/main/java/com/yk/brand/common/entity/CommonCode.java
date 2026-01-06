package com.yk.brand.common.entity;

import com.yk.brand.enums.UseStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;

import java.util.ArrayList;
import java.util.List;


/*
    공통 코드 정의
 */
@Entity
@Getter
@Setter
@ToString(callSuper = true, exclude = {"parent", "children"})
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CommonCode extends BaseEntity {

    @Comment("그룹 코드")
    private String groupCode;  //그룹 코드

    @Comment("코드")
    private String code;    //코드

    @Comment("코드명")
    private String name;    //코드명

    @Comment("내용") @Lob
    private String content;

    @Comment("순서")
    private int orderNumber;   //순서

    @Comment("부모 코드")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private CommonCode parent;   //순서

    @Comment("Reference - 업무분야 키워드")
    private String reference01;

    @Comment("부모 ID")
    @OneToMany(mappedBy = "parent")
    @Builder.Default
    @OrderBy("orderNumber ASC")
    private List<CommonCode> children = new ArrayList<>();

    @Comment("노출 여부 ENABLED : 노출, DISABLED : 미노출")
    @Enumerated(EnumType.STRING)
    private UseStatus useStatus;

    public void update(CommonCode commonCode) {
        this.groupCode = commonCode.getGroupCode();
        this.code = commonCode.getCode();
        this.name = commonCode.getName();
        this.content = commonCode.getContent();
        this.orderNumber = commonCode.getOrderNumber();
        this.useStatus = commonCode.getUseStatus();
        this.reference01 = commonCode.getReference01();
    }

    /* 게시글 업데이트, 등록 시 업무분야 미리보기 콘텐츠 내용 같이 update */
    public void updateDescription(String description) {
        this.content = description;
    }
}
