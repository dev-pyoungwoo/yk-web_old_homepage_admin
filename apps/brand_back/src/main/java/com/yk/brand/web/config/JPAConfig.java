package com.yk.brand.web.config;

import com.yk.brand.entity.AdminAccount;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

@Configuration
@EnableJpaAuditing
public class JPAConfig implements AuditorAware<Long> {

    /**
     * TODO 로그인 개발 이후, 토큰 내 회원 정보를 return 하는 방식으로 변경 필요
     * @CreatedBy, @LastModifiedBy을 위한 설정
     * @return 사용자 계정 정보
     */
    @Override
    public Optional<Long> getCurrentAuditor() {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated() || authentication.getPrincipal().equals("anonymousUser")) {
            return Optional.empty();
        }

        AdminAccount userDetails = (AdminAccount) authentication.getPrincipal();

        return Optional.of(userDetails.getId()); // 사용자 ID 리턴
    }

}
