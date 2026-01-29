package com.yk.brand.entity.mapping;

import com.yk.brand.common.entity.BaseEntity;
import com.yk.brand.common.utils.sort.Orderable;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Menu;
import com.yk.brand.enums.UseStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

import java.util.ArrayList;
import java.util.List;

@Entity
@Builder
@Getter
@ToString(callSuper = true)
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
@Where(clause = "deleted = false")
@SQLDelete(sql = "update user_menu set deleted = true where seq = ?")
public class UserMenu extends BaseEntity implements Orderable {

    @Comment("메뉴 seq")
    @Setter
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "menu_seq")
    private Menu menu;

    @Comment("parent seq")
    @Setter
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private UserMenu parent;

    @Builder.Default
    @Comment("하위 메뉴 목록")
    @OneToMany(mappedBy = "parent")
    @OrderBy("orderNumber ASC")
    private List<UserMenu> children = new ArrayList<>();

    @Setter
    @Comment("센터 정보")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "center_seq")
    private CenterInformation center;

    @Comment("커스텀 이름")
    private String name;

    @Comment("커스텀 urlSlug")
    private String urlSlug;

    @Comment("추천 검색어")
    private String keywords;

    @Comment("노출 순서")
    @Setter
    private int orderNumber;

    @Builder.Default
    @Comment("상태(사용여부)")
    @Enumerated(EnumType.STRING)
    private UseStatus status = UseStatus.ENABLED;

    @Lob
    @Comment("SEO 정보")
    private String meta;

    @Builder.Default
    @Comment("삭제 여부")
    private boolean deleted = false;

    /**
     * 사용자 메뉴 UPDATE
     * @param entity :: 수정사항
     */
    public UserMenu toUpdateEntity(UserMenu entity) {
        this.name = entity.getName();
        this.keywords = entity.getKeywords();
        this.orderNumber = entity.getOrderNumber();
        this.status = entity.getStatus();
        this.meta = entity.getMeta();
        this.urlSlug = entity.getUrlSlug();
        return this;
    }

    /* breadCrumb 생성 */
    public String getBreadcrumbs() {
        if(this.parent == null) return this.name ;
        return this.parent.getBreadcrumbs() + "," + this.name;
    }

    /* 커스텀 데이터가 없다면 super 메뉴 slug return :: 그것마저 없다면 null */
    public String getUrlSlug() {
        if(this.urlSlug == null) {
            if (this.menu == null) return null;
            return this.menu.getUrlSlug();
        }
        return this.urlSlug;
    }

    /* 커스텀 데이터가 없다면 super 메뉴 name return :: 그것마저 없다면 null */
    public String getName() {
        if(this.name == null) {
            if (this.menu == null) return null;
            return this.menu.getName();
        }
        return this.name;
    }

}
