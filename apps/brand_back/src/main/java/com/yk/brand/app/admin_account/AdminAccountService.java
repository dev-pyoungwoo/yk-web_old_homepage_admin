package com.yk.brand.app.admin_account;

import com.yk.brand.app.admin_account.repository.AdminAccountRepository;
import com.yk.brand.entity.AdminAccount;
import com.yk.brand.enums.AdminRole;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.admin.auth.LoginRequest;
import com.yk.brand.web.utils.PasswordUtil;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.util.Assert;

@Service
@RequiredArgsConstructor
@Transactional
public class AdminAccountService implements UserDetailsService {

    private final AdminAccountRepository adminAccountRepository;

    /**
     * 계정 조회
     * @param loginRequest : 로그인 입력 값 (이메일, 비밀번호)
     */
    public AdminAccount findAccount(LoginRequest loginRequest) {
        AdminAccount account = getAdminAccount(loginRequest);
        if (
                account != null &&
                        PasswordUtil.matches(loginRequest.getPassword(), account.getPassword())
        ) {
            return account;
        }
        return null;
    }

    public AdminAccount passwordChange(String email, PasswordChange passwordChange) {
        AdminAccount adminAccount = adminAccountRepository.findByEmail(email)
                .orElseThrow(EntityNotFoundException::new);

        adminAccount.changePassword(passwordChange.currentPassword(), passwordChange.newPassword());

        return adminAccount;
    }

    /* 계정 조회 */
    private AdminAccount getAdminAccount(LoginRequest loginRequest) {
        return adminAccountRepository.getByEmail(loginRequest.getEmail())
                .orElse(null);
    }

    //
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return adminAccountRepository.getByEmail(email).orElseThrow(() -> new UsernameNotFoundException("사용자를 찾을 수 없습니다: " + email));

    }

    public String createUserAccount(String email, String name, AdminRole role) {
        adminAccountRepository.findByEmail(email).ifPresent((account) -> {
            throw new IllegalArgumentException("이미 존재하는 회원입니다.");
        });

        AdminAccount createdAccount = AdminAccount.createUserAccount(email, name, role);
        AdminAccount savedAccount = adminAccountRepository.save(createdAccount);
        String rawPassword = createdAccount.generatePassword();

        Assert.hasText(rawPassword, "비밀번호가 없습니다");

        return rawPassword;
    }

    public String resetRandomPassword(String id) {
        AdminAccount adminAccount = adminAccountRepository.getByEmail(id)
                .orElseThrow(EntityNotFoundException::new);

        return adminAccount.generatePassword();
    }

}