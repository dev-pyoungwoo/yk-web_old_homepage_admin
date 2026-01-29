package com.yk.brand.entity;

import com.yk.brand.common.entity.BaseEntity;
import com.yk.brand.entity.mapping.UserMenu;
import com.yk.brand.enums.UseStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

import java.util.List;

@Entity
@Builder
@Getter
@ToString(callSuper = true)
@AllArgsConstructor
@NoArgsConstructor
@Where(clause = "deleted = false")
@SQLDelete(sql = "update menu set deleted = true where seq = ?")
public class Menu extends BaseEntity {

    @Comment("메뉴명")
    private String name;

    @Comment("url_slug")
    private String urlSlug;

    @Enumerated(EnumType.STRING)
    @Comment("상태(사용여부)")
    @Builder.Default
    private UseStatus status = UseStatus.ENABLED;

    @Builder.Default
    @Comment("삭제 여부")
    private boolean deleted = false;

    @Builder.Default
    private boolean isAdmin = false;

    @OneToMany(mappedBy = "menu", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<UserMenu> userMenus;

    /**
     * 메뉴 UPDATE
     *
     * @param menu :: 메뉴 수정 사항
     */
    public Menu toUpdateEntity(Menu menu) {
        this.name = menu.getName();
        this.urlSlug = menu.getUrlSlug();
        this.status = menu.getStatus();
        this.isAdmin = menu.isAdmin();

        return this;
    }

    public boolean isDisabled() {
        return status != UseStatus.ENABLED;
    }

}
