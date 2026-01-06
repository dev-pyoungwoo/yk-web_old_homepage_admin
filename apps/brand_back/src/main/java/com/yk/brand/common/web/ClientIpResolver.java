package com.yk.brand.common.web;

import jakarta.servlet.http.HttpServletRequest;

public interface ClientIpResolver {
    String resolve(HttpServletRequest request);
}
