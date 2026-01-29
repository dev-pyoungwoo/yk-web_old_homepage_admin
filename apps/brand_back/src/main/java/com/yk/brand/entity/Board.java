package com.yk.brand.entity;

import com.yk.brand.common.entity.BaseEntity;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.entity.mapping.BoardBusinessCategory;
import com.yk.brand.entity.mapping.BoardContent;
import com.yk.brand.entity.mapping.BoardHashTag;
import com.yk.brand.entity.mapping.LawyerCase;
import com.yk.brand.enums.BoardProcessStep;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;

@Entity
@Builder
@Getter
@ToString(callSuper = true, exclude = {"businessCategories", "hashTags", "lawyers", "businessCategory", "contents"})
@AllArgsConstructor
@Where(clause = "deleted = false")
@SQLDelete(sql = "update board set deleted = true where seq = ?")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Comment("게시판")
public class Board extends BaseEntity {
    private String title;
    private String result;
    private String description;
    private String metaTitle;
    private String metaDescription;
    private String metaKeywords;
    private String content;
    private long hit;
    private boolean pinned;
    private String subTitle;
    private String engId;
    private String thumbnailPath;

    @Setter
    @Comment("thumbnail 파일 그룹 SEQ")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "thumbnail_seq")
    private FileGroup thumbnail;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private UseStatus status = UseStatus.ENABLED;

    @Setter
    @Enumerated(EnumType.STRING)
    private CommonGroupType type;

    @Builder.Default
    @OneToMany(mappedBy = "board", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<LawyerCase> lawyers = new LinkedList<>();

    @Setter
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "business_category_seq")
    private CommonCode businessCategory;

    @Setter
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sub_type")
    private CommonCode subType;

    @Builder.Default
    @OneToMany(mappedBy = "board", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BoardBusinessCategory> businessCategories = new LinkedList<>();

    @Builder.Default
    @OneToMany(mappedBy = "board", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BoardHashTag> hashTags = new LinkedList<>();

    @Builder.Default
    @OneToMany(mappedBy = "board", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<BoardContent> contents = new HashSet<>();

    @Builder.Default
    @Comment("삭제 여부")
    private boolean deleted = false;

    @Comment("센터 일련번호")
    private Long centerSeq;

    @Setter
    @Comment("분사무소 정보")
    @ManyToOne(fetch = FetchType.LAZY)
    private BranchInformation branchInformation;

    @Comment("진행상태")
    @Enumerated(EnumType.STRING)
    private BoardProcessStep processStep;

    @Setter
    @Comment("언론보도 작성일")
    private LocalDateTime publishedAt;

    public void update(Board updateLawyer) {
        this.title = updateLawyer.getTitle();
        // Board -> content가 있는경우 update 진행
        if (updateLawyer.getContent() != null) this.content = updateLawyer.getContent();
        this.subTitle = updateLawyer.getSubTitle();
        if ( updateLawyer.getResult() != null && !updateLawyer.getResult().trim().isEmpty()) this.result = updateLawyer.getResult();
        this.pinned = updateLawyer.isPinned();
        this.description = updateLawyer.getDescription();
        if ( updateLawyer.getBusinessCategory() != null )this.businessCategory = updateLawyer.getBusinessCategory();
        this.metaTitle = updateLawyer.getMetaTitle();
        this.status = updateLawyer.getStatus();
        this.metaDescription = updateLawyer.getMetaDescription();
        this.metaKeywords = updateLawyer.getMetaKeywords();
        this.subType = updateLawyer.getSubType();
        this.centerSeq = updateLawyer.getCenterSeq();
        if (updateLawyer.getBranchInformation() != null) this.branchInformation = updateLawyer.getBranchInformation();
        if (updateLawyer.getBusinessCategory() != null) this.businessCategory = updateLawyer.getBusinessCategory();
        if (updateLawyer.getThumbnail() != null) this.thumbnail = updateLawyer.getThumbnail();
        if (updateLawyer.getPublishedAt() != null) this.publishedAt = updateLawyer.getPublishedAt();
    }

    public void setLawyers(List<Lawyer> lawyers) {
        this.lawyers.clear(); // 기존 연관 삭제 (orphanRemoval 발동)
        lawyers.forEach(this::addLawyer);
    }

    public void addLawyer(Lawyer lawyer) {
        LawyerCase lawyerCase = LawyerCase.builder()
                .board(this)
                .lawyer(lawyer)
                .build();

        lawyers.add(lawyerCase);
    }

    public void setBusinessCategories(List<CommonCode> businessCategories) {
        this.businessCategories.clear(); // 기존 연관 삭제 (orphanRemoval 발동)
        businessCategories.forEach(this::addBusinessCategory);
    }

    public void addBusinessCategory(CommonCode businessCategory) {
        BoardBusinessCategory mapping = BoardBusinessCategory.builder()
                .businessCategory(businessCategory)
                .board(this)
                .build();

        businessCategories.add(mapping);
    }

    public void setHashTags(List<HashTag> hashTags) {
        this.hashTags.clear(); // 기존 연관 삭제 (orphanRemoval 발동)
        hashTags.forEach(this::addHashTag);
    }

    public void addHashTag(HashTag hashTag) {
        this.hashTags.add(BoardHashTag.builder()
                .hashTag(hashTag)
                .board(this)
                .build());
    }

    public void setContents(Collection<BoardContent> newContents) {
        // newContents에서 모든 ID를 추출하여 집합(Set)으로 저장
        this.contents.clear();
        for (BoardContent boardContent : newContents) {
            this.addContent(boardContent);
            boardContent.setBoard(this);
        }
    }

    public void addContent(BoardContent boardContent) {
        this.contents.add(boardContent);
        boardContent.setBoard(this);
    }

    /**
     * LawyerCase get 함수 custom -> active 상태인 구성원만 가져오기
     * @return :: 구성원 상태가 active인 LawyerCase list return
     */
    public List<LawyerCase> getLawyers() {
        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
        return this.lawyers.stream()
                .filter(lawyerCase -> lawyerCase.getLawyer().isActive(now))
                .toList();
    }

    public void increaseHit() {
        this.hit++;
    }
}
