package com.yk.brand.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.sun.jna.platform.win32.Advapi32Util;
import com.yk.brand.common.entity.FileGroup;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;

@Entity
@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Sns {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Comment("순번 (Primary Key)")
    @Column(name = "seq")
    private Long id;

    @Comment("센터 seq")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "center_seq")
    private CenterInformation center;

    @Comment("구분") private String snsType;
    @Comment("url") private String url;

    @Setter
    @Comment("file group seq")
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "file_group_seq")
    private FileGroup logo;

    @Builder.Default @Comment("노출 순서")
    private int orderNumber = 0;

    @Comment("삭제 여부") @Builder.Default
    private boolean deleted = false;

    @JsonIgnore
    public void update(Sns sns) {
        this.snsType = sns.snsType;
        this.url = sns.url;
        this.orderNumber = sns.orderNumber;
    }

}
