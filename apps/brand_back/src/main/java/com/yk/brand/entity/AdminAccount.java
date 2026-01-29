package com.yk.brand.entity;

import com.yk.brand.common.entity.BaseEntity;
import com.yk.brand.entity.mapping.AdminMenu;
import com.yk.brand.enums.AdminRole;
import com.yk.brand.web.utils.PasswordUtil;
import jakarta.persistence.*;
import lombok.*;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.RandomStringUtils;
import org.hibernate.annotations.Comment;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Slf4j
@Entity
@Getter @ToString(exclude = "menus")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AdminAccount extends BaseEntity implements UserDetails {

    @Comment("이메일")
    @Column(unique = true)
    private String email;

    @Comment("비밀번호")
    @Setter
    private String password;

    @Comment("이름")
    private String name;

    @Comment("역할")
    @Enumerated(EnumType.STRING)
    private AdminRole role = AdminRole.MANAGER;

    @OneToMany(mappedBy = "account", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private final Set<AdminMenu> menus = new HashSet<>();

    public void addMenu(AdminMenu menu) {
        menus.add(menu);
        menu.setAccount(this);
    }

    public void removeMenu(AdminMenu menu) {
        menus.remove(menu);
        menu.setAccount(null);
    }

    public static AdminAccount createUserAccount(String email, String name, AdminRole role) {
        AdminAccount adminAccount = new AdminAccount();
        adminAccount.email = email;
        adminAccount.name = name;
        adminAccount.role = role;
        return adminAccount;
    }

    public String generatePassword() {
        String randomStr = RandomStringUtils.randomAlphanumeric(12);
        this.password = PasswordUtil.encode(randomStr);
        return randomStr;
    }

    public void changePassword(String currentPassword,String newPassword) {
        // TODO - 정책에 맞는 변경 로직 추가
        if(!PasswordUtil.matches(currentPassword,this.password)) {
            log.info("DB와 Paramter의 패스워드가 일치 하지 않습니다. user email = {}", this.email);
            throw new IllegalArgumentException("변경 할 수 없습니다.");
        }
        this.password = PasswordUtil.encode(newPassword);
    }

    public void changeName(String name) {
        this.name = name;
    }

    public void changeRole(AdminRole role) {
        this.role = role;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + this.role.name()));
    }

    @Override
    public String getUsername() {
        return this.email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
