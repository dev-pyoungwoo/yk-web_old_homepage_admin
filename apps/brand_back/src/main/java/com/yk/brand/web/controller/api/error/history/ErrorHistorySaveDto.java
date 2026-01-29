package com.yk.brand.web.controller.api.error.history;

import com.yk.brand.domain.errorHistory.ErrorHistory;
import jakarta.servlet.http.HttpServletRequest;

public record ErrorHistorySaveDto(
        String message
) {

    public ErrorHistory toEntity(HttpServletRequest request) {
        return ErrorHistory.builder()
                .ip(request.getRemoteAddr())
                .url(request.getRequestURL().toString())
                .userAgent(request.getHeader("User-Agent"))
                .message(message)
                .build();
    }
}
