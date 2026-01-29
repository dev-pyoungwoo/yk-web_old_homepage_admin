package com.yk.brand.web.controller.admin.auth;

import com.yk.brand.app.admin_account.AdminAccountService;
import com.yk.brand.app.admin_account.PasswordChange;
import com.yk.brand.entity.AdminAccount;
import com.yk.brand.web.config.JwtTokenProvider;
import com.yk.brand.web.controller.admin.auth.dto.AdminAccountDTO;
import com.yk.brand.web.utils.ResponseDTO;
import lombok.AllArgsConstructor;
import lombok.Data;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.util.Assert;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/admin/v1/auth")
@AllArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final AdminAccountService adminAccountService;


    @PatchMapping("/password-change")
    public ResponseDTO<?> passwordChange(@AuthenticationPrincipal AdminAccount user, @RequestBody PasswordChange passwordChange) {
        adminAccountService.passwordChange(user.getEmail(), passwordChange);

        // 재로그인
        SecurityContextHolder.clearContext();

        return ResponseDTO.<String>builder()
                .data("변경 완료 되었습니다. 다시 로그인해주세요.")
                .build();
    }

    /**
     * 로그인
     * @param loginRequest :: 로그인 정보 [ 이메일, 비밀번호 ]
     * @return :: JWT 토큰
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getEmail(),
                        loginRequest.getPassword()
                )
        );

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String accessToken = jwtTokenProvider.generateAccessToken(userDetails);
        String refreshToken = jwtTokenProvider.generateRefreshToken(userDetails);

        AdminAccount adminAccount = adminAccountService.findAccount(loginRequest);
        AdminAccountDTO admin = AdminAccountDTO.builder()
                .id(adminAccount.getId())
                .email(adminAccount.getEmail())
                .name(adminAccount.getName())
                .role(adminAccount.getRole())
                .build();

        Map<String, Object> response = new HashMap<>();
        response.put("accessToken", accessToken);
        response.put("refreshToken", refreshToken);
        response.put("expiresIn", jwtTokenProvider.extractExpiration(accessToken));
        response.put("user", admin);

        return ResponseEntity.ok(response);
    }

    /**
     * 토큰 갱신
     * @param refreshTokenRequest :: 리프레시 토큰 정보
     * @return :: 새로운 액세스 토큰
     */
    @PostMapping("/refresh-token")
    public ResponseEntity<?> refreshToken(@RequestBody RefreshTokenRequest refreshTokenRequest) {
        String refreshToken = refreshTokenRequest.getRefreshToken();
        String email = jwtTokenProvider.extractUsername(refreshToken);

        UserDetails userDetails = adminAccountService.loadUserByUsername(email);

        if (jwtTokenProvider.validateToken(refreshToken, userDetails)) {
            String newAccessToken = jwtTokenProvider.generateAccessToken(userDetails);

            Map<String, Object> response = new HashMap<>();
            response.put("accessToken", newAccessToken);
            response.put("expiresIn", jwtTokenProvider.extractExpiration(newAccessToken).getTime());

            return ResponseEntity.ok(response);
        }

        return ResponseEntity.badRequest().body("유효하지 않은 리프레시 토큰입니다.");
    }

    /**
     * 현재 인증된 사용자 정보 조회
     */
//    @GetMapping("/me")
//    public ResponseEntity<?> me(Authentication authentication) {
//        if (authentication != null && authentication.isAuthenticated()) {
//            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
//            AdminAccount adminAccount = adminAccountService.findByEmail(userDetails.getUsername());
//
//            Map<String, Object> response = new HashMap<>();
//            response.put("email", adminAccount.getEmail());
//            response.put("name", adminAccount.getName());
//            response.put("role", adminAccount.getRole());
//
//            return ResponseEntity.ok(response);
//        }
//
//        return ResponseEntity.status(401).body("인증 정보가 없습니다.");
//    }

    // 리프레시 토큰 요청 DTO
    @Data
    public static class RefreshTokenRequest {
        private String refreshToken;
    }


    //세션 기반 로그인 구현
//    private final AdminAccountService adminAccountService;
//
//    /**
//     * 로그인
//     * @param loginRequest :: 로그인 정보 [ 아이디, 비밀번호 ]
//     * @param session      :: 세션에 정보 저장
//     * @return             :: JSESSIONID 쿠키 return
//     */
//    @PostMapping("/login")
//    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest, HttpSession session) {
//
//        AdminAccount account = adminAccountService.findAccount(loginRequest);
//
//        if (account != null) {
//            // 계정정보
//            AdminAccountDTO admin = AdminAccountDTO.builder()
//                    .id(account.getId())
//                    .email(account.getEmail())
//                    .name(account.getName())
//                    .role(account.getRole())
//                    .build();
//
//            // 유효 시간 설정 (초 단위)
//            int expiresIn = 3600; // 1시간
//
//            // 세션 저장
//            session.setAttribute("user", admin);
//            session.setAttribute("tokenExpireTime", System.currentTimeMillis() + (expiresIn * 1000));
//            session.setMaxInactiveInterval(expiresIn); // 세션 유효 시간 설정 (초 단위)
//
//            // 응답 객체 구성
//            Map<String, Object> response = new HashMap<>();
//            response.put("accessToken", "dummy-access-token");
//            response.put("refreshToken", "dummy-refresh-token");
//            response.put("expiresIn", expiresIn);
//            response.put("user", admin); //
//            return ResponseEntity.ok(response);
//        } else {
//            return ResponseEntity.status(401).body("아이디 또는 비밀번호 오류");
//        }
//    }
//
//    /**
//     * 토큰 유효기간 연장 API
//     * @param refreshTokenRequest :: 리프레시 토큰 정보
//     * @param session :: 현재 세션
//     * @return :: 새로운 액세스 토큰과 만료 시간
//     */
//    @PostMapping("/refresh-token")
//    public ResponseEntity<?> refreshToken(@RequestBody RefreshTokenRequest refreshTokenRequest, HttpSession session) {
//        System.out.println("세션 ID: " + session.getId());
//        System.out.println("세션 속성: " + session.getAttribute("user"));
//
//        // 로그인 상태 확인
//        AdminAccountDTO user = (AdminAccountDTO) session.getAttribute("user");
//        if (user == null) {
//            return ResponseEntity.status(401).body("로그인이 필요합니다");
//        }
//
//        // 리프레시 토큰 검증 (실제 구현에서는 더 복잡한 검증 로직 필요)
//        if (!"dummy-refresh-token".equals(refreshTokenRequest.getRefreshToken())) {
//            // 유효하지 않은 리프레시 토큰이면 로그아웃 처리
//            session.invalidate();
//            return ResponseEntity.status(401).body("유효하지 않은 리프레시 토큰입니다");
//        }
//
//        // 새 유효 시간 설정 (초 단위)
//        int newExpiresIn = 3600; // 1시간 연장
//
//        // 세션 유효 시간 연장
//        session.setAttribute("tokenExpireTime", System.currentTimeMillis() + (newExpiresIn * 1000));
//        session.setMaxInactiveInterval(newExpiresIn);
//
//        // 새 토큰 발급 (실제 구현에서는 JWT 같은 진짜 토큰 생성 필요)
//        String newAccessToken = "new-dummy-access-token-" + System.currentTimeMillis();
//        String newRefreshToken = "new-dummy-refresh-token-" + System.currentTimeMillis();
//
//        // 응답 객체 구성
//        Map<String, Object> response = new HashMap<>();
//        response.put("accessToken", newAccessToken);
//        response.put("refreshToken", newRefreshToken);
//        response.put("expiresIn", newExpiresIn);
//        response.put("user", user);
//
//        return ResponseEntity.ok(response);
//    }
//
//    /**
//     * 로그인 여부 확인 API
//     * @param session :: 현재 요청과 연결된 HttpSession 객체
//     */
//    @GetMapping("/me")
//    public ResponseEntity<?> me(HttpSession session) {
//        AdminAccountDTO user = (AdminAccountDTO) session.getAttribute("user");
//        if (user != null) {
//            return ResponseEntity.ok(user); // 유저 객체 반환
//        } else {
//            return ResponseEntity.status(401).body("로그인 필요");
//        }
//    }
//
//    /**
//     * 로그아웃
//     * @param session :: 현재 요청과 연결된 HttpSession 객체
//     */
//    @PostMapping("/logout")
//    public ResponseEntity<?> logout(HttpSession session) {
//        session.invalidate();
//        return ResponseEntity.ok("로그아웃 완료");
//    }
//
//    // 리프레시 토큰 요청 DTO
//    @Data
//    public static class RefreshTokenRequest {
//        private String refreshToken;
//    }
}