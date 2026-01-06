package com.yk.brand.common.web;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

@Component
public class DefaultClientIpResolver implements ClientIpResolver {

    @Override
    public String resolve(HttpServletRequest request) {
        return IpUtils.resolveClientIp(request);
    }
}
