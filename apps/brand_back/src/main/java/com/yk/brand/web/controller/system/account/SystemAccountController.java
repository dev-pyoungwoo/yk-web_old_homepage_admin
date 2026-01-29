package com.yk.brand.web.controller.system.account;

import com.yk.brand.app.admin_account.AdminAccountService;
import com.yk.brand.app.admin_account.repository.AdminAccountRepository;
import com.yk.brand.entity.AdminAccount;
import com.yk.brand.enums.AdminRole;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/system/v1/account")
@RequiredArgsConstructor
@Tag(name = "계정 관리")
public class SystemAccountController {

    private final AdminAccountService adminAccountService;
    private final AdminAccountRepository adminAccountRepository;

    @Transactional(readOnly = true)
    @GetMapping
    public ResponseDTO<?> findAccountAll() {
        List<AdminAccount> allAccounts = adminAccountRepository.findAdminAccountsBy();
        return ResponseDTO.<List<SystemAccountDto>>builder()
                .data(allAccounts.stream().map(SystemAccountDto::to).toList())
                .message("SUCCESS")
                .build();
    }

    @PostMapping
    public ResponseDTO<String> createAccount(@RequestParam("email") String email,
                                             @RequestParam("name") String name,
                                             @RequestParam("role") AdminRole role
    ) {
        String randomStr = adminAccountService.createUserAccount(email, name, role);

        return ResponseDTO.<String>builder()
                .data(randomStr)
                .build();
    }

    @PutMapping("/reset/{email}")
    public ResponseDTO<String> resetPassword(@PathVariable("email") String id) {
        String randomStr = adminAccountService.resetRandomPassword(id);

        return ResponseDTO.<String>builder()
                .data(randomStr)
                .build();
    }


}
