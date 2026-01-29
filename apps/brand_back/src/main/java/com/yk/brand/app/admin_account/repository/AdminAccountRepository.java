package com.yk.brand.app.admin_account.repository;

import com.yk.brand.entity.AdminAccount;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Transactional
public interface AdminAccountRepository extends JpaRepository<AdminAccount, Long> {
    Optional<AdminAccount> getByEmail(String email);

    @EntityGraph(attributePaths = {"menus"})
    List<AdminAccount> findAdminAccountsBy();

    Optional<AdminAccount> findByEmail(String email);
}
