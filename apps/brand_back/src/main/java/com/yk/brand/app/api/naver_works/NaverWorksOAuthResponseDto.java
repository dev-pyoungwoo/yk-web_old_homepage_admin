package com.yk.brand.app.api.naver_works;

import lombok.Getter;
import lombok.ToString;

@Getter
@ToString
public class NaverWorksOAuthResponseDto {
    private String access_token;
    private String refresh_token;
    private String scope;
    private String token_type;
    private String expires_in;
}
