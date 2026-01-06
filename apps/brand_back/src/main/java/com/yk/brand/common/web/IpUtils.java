package com.yk.brand.common.web;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;


public final class IpUtils {

    // 필요시 운영 프록시/Nginx/ALB IP를 등록해서 XFF 신뢰 범위 제한
    private static final Set<String> TRUSTED_PROXIES = Set.of(
            // "127.0.0.1", "10.0.0.0/8" 같은 CIDR 처리는 별도 유틸로, 여기선 단건 예시
    );

    private static final List<String> IP_HEADER_CANDIDATES = List.of(
            "X-Forwarded-For",
            "X-Real-IP",
            "Proxy-Client-IP",
            "WL-Proxy-Client-IP",
            "HTTP_CLIENT_IP",
            "HTTP_X_FORWARDED_FOR"
    );

    public static String resolveClientIp(HttpServletRequest request) {
        String remote = request.getRemoteAddr();
        boolean fromTrustedProxy = TRUSTED_PROXIES.isEmpty() || TRUSTED_PROXIES.contains(remote);

        for (String header : IP_HEADER_CANDIDATES) {
            String value = request.getHeader(header);
            if (value != null && !value.isBlank() && !"unknown".equalsIgnoreCase(value)) {
                String ip = value;
                // X-Forwarded-For: client, proxy1, proxy2 ...
                if ("X-Forwarded-For".equalsIgnoreCase(header)) {
                    ip = ip.split(",")[0].trim();
                    if (!fromTrustedProxy) break; // 신뢰 프록시가 아닐 때는 XFF 미신뢰(옵션)
                } else {
                    ip = ip.trim();
                }
                return normalizeLoopback(ip);
            }
        }
        return normalizeLoopback(remote);
    }

    private static String normalizeLoopback(String ip) {
        return "::1".equals(ip) ? "127.0.0.1" : ip;
    }
}
