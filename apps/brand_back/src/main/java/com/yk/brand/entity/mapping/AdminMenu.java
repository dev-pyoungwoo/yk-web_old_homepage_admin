package com.yk.brand.entity.mapping;

import com.yk.brand.entity.AdminAccount;
import com.yk.brand.entity.Menu;
import jakarta.persistence.*;
import lombok.*;

import java.util.HashSet;
import java.util.Set;

@Entity
@Builder
@Getter @Setter
@ToString(callSuper = true, exclude = {"parent", "children"})
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AdminMenu {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private Long orderNumber;

    @ManyToOne
    @JoinColumn(name = "parent_id")
    private AdminMenu parent;

    @Builder.Default
    @OneToMany(mappedBy = "parent", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<AdminMenu> children = new HashSet<>();

    @ManyToOne
    @JoinColumn(name = "admin_seq")
    private AdminAccount account;

    @ManyToOne
    @JoinColumn(name = "menu_seq")
    private Menu menu;

    public boolean isDirectory() {
        return this.menu == null;
    }

    public void addItem(AdminMenu item) {
        children.add(item);
        item.parent = this;
        item.account = this.account;
    }

    public void removeItem(AdminMenu item) {
        children.remove(item);    // 부모의 children Set에서 제거
        item.parent = null;       // item의 parent를 null로 설정
    }

    /**
     * 삭제 전 연관관계 정리
     * orphanRemoval과 cascade를 올바르게 동작시키기 위한 준비 작업
     */
    public void prepareForDeletion() {
        // 부모가 있다면 부모의 children에서 먼저 제거
        if (this.parent != null) {
            this.parent.removeItem(this);
        }

        // 자식들을 모두 제거 (orphanRemoval = true로 인해 DB에서도 삭제됨)
        this.children.clear();
    }
}
