package com.yk.brand.web.utils;

import jakarta.servlet.http.HttpServletRequest;

public class HttpServletRequestHolder {

    private static final ThreadLocal<HttpServletRequest> requestThreadLocal = new ThreadLocal<>();

    /**
     * 요청 객체 설정
     * @param request
     */
    public static void setRequest(HttpServletRequest request) {
        requestThreadLocal.set(request);
    }

    /**
     * 요청 객체 가져오기
     * @return
     */
    public static HttpServletRequest getRequest() {
        return requestThreadLocal.get();
    }

    /**
     * 요청 객체 제거
     */
    public static void clear() {
        requestThreadLocal.remove();
    }
}