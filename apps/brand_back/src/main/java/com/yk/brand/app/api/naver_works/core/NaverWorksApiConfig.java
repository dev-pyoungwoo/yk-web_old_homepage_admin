package com.yk.brand.app.api.naver_works.core;

import lombok.Builder;
import lombok.Getter;
import lombok.ToString;

import java.security.KeyFactory;
import java.security.PrivateKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.util.Base64;

@Builder
@Getter @ToString
public class NaverWorksApiConfig {
    private String clientId;
    private String clientSecret;
    private String serviceAccount;
    private String scope;
    private String botId;
    private String privateKeyPem;

    // PEM 형식의 Private Key를 PrivateKey 객체로 변환
    public PrivateKey getPrivateKeyFromPem() throws Exception {
        String privateKeyPem = this.privateKeyPem.replace("-----BEGIN PRIVATE KEY-----", "")
                .replace("-----END PRIVATE KEY-----", "")
                .replaceAll("\\s+", "");
        byte[] keyBytes = Base64.getDecoder().decode(privateKeyPem);
        PKCS8EncodedKeySpec keySpec = new PKCS8EncodedKeySpec(keyBytes);
        return KeyFactory.getInstance("RSA").generatePrivate(keySpec);
    }
}
