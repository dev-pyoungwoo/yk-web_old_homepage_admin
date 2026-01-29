package com.yk.brand.web.controller.api.records;

// TODO - Path 정보 공통화 ( 링크는 url로 통일 후 리펙토링 )
public record Path(
        String alt, String url, int orderNumber
) {}
