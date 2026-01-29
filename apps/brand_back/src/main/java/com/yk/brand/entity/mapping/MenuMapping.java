package com.yk.brand.entity.mapping;

import com.yk.brand.entity.Menu;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;

import java.util.ArrayList;
import java.util.List;

@Entity
@Builder
@Getter
@ToString(exclude = {"parent", "children"})
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MenuMapping {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Builder.Default
    @Comment("하위 그룹 목록")
    @OneToMany(mappedBy = "parent")
    private List<MenuMapping> children = new ArrayList<>();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    @Setter
    @Comment("부모 코드")
    private MenuMapping parent;

    @ManyToOne
    @JoinColumn(name = "menu_seq")
    @Setter
    private Menu menu;

    @Comment("폴더명")
    @Setter
    private String groupName;

    public void update(MenuMapping menuMapping) {
        this.groupName = menuMapping.getGroupName();
        this.parent = menuMapping.getParent();
    }
}
