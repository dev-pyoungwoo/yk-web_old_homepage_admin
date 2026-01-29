package com.yk.brand.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;

@Entity
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Where(clause = "deleted = false")
@SQLDelete(sql = "update naver_place set deleted = true where seq = ?")
@Comment("네이버 플레이스 리뷰")
public class NaverPlace {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Comment("순번 (Primary Key)") @Column(name = "seq")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "branch_seq")
    @Comment("분사무소 seq")
    private BranchInformation branch;

    @Comment("작성자(아이디)")
    private String writer;

    @Comment("네이버 유저 아이디")
    private String naverUserId;

    @Comment("내용")
    @Lob
    private String content;

    @Column(updatable = false) @Comment("등록일")
    private LocalDateTime createdAt;

    @Builder.Default @Comment("삭제 여부")
    private boolean deleted = false;

    @Comment("네이버플레이스 리뷰 작성일")
    private LocalDateTime authoredAt;

    public String getWriterName() {
        return StringUtils.hasText(naverUserId) ? naverUserId : writer;
    }

}
