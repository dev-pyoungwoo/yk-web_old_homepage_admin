package com.yk.brand.web.utils;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

public class PasswordUtil {
    private static final PasswordEncoder encoder = new BCryptPasswordEncoder();

    // 암호화
    public static String encode(String rawPassword) {
        return encoder.encode(rawPassword);
    }

    /**
     * 평문, 해시 비교
     * @param rawPassword    :: 평문 password
     * @param hashedPassword :: 해시화된 password (DB속 password 정보)
     */
    public static boolean matches(String rawPassword, String hashedPassword) {
        return encoder.matches(rawPassword, hashedPassword);
    }
}

