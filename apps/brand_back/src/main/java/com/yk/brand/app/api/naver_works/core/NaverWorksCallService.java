package com.yk.brand.app.api.naver_works.core;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.yk.brand.app.api.naver_works.NaverWorksOAuthResponseDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;

import java.nio.charset.StandardCharsets;
import java.security.PrivateKey;
import java.security.Signature;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@RequiredArgsConstructor
public class NaverWorksCallService {
    private final NaverWorksRegistryService registryService;
    private final RestClient restClient = RestClient.builder().build();
    private final ObjectMapper objectMapper;

    private static final ExecutorService executor = Executors.newFixedThreadPool(10);

    // Base64 URL encoding (PHP base64UrlEncode 대체)
    private String base64UrlEncode(byte[] data) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(data);
    }

    // JWT 생성 (PHP generateJwt 대체)
    private String generateJwt(NaverWorksApiConfig naverWorksApiConfig) {
        Map<String, Object> header = Map.of("alg", "RS256", "typ", "JWT");

        long now = System.currentTimeMillis() / 1000;
        Map<String, Object> payload = Map.of(
                "iss", naverWorksApiConfig.getClientId(),
                "sub", naverWorksApiConfig.getServiceAccount(),
                "iat", now,
                "exp", now + 3600
        );

        try {
            String base64Header = base64UrlEncode(objectMapper.writeValueAsBytes(header));
            String base64Payload = base64UrlEncode(objectMapper.writeValueAsBytes(payload));
            String dataToSign = base64Header + "." + base64Payload;

            // Private Key 변환 및 서명
            PrivateKey privateKey = naverWorksApiConfig.getPrivateKeyFromPem();
            Signature signature = Signature.getInstance("SHA256withRSA");
            signature.initSign(privateKey);
            signature.update(dataToSign.getBytes(StandardCharsets.UTF_8));

            String base64Signature = base64UrlEncode(signature.sign());

            return dataToSign + "." + base64Signature;
        }catch (Exception e) {
            throw new RuntimeException("서버 에러");
        }
    }

    // 토큰 요청 (PHP getToken 대체)
    private String getToken(NaverWorksApiConfig naverWorksApiConfig) {
        String url = "https://auth.worksmobile.com/oauth2/v2.0/token";

        // Form data를 x-www-form-urlencoded 형식으로 설정
        MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
        body.add("assertion", generateJwt(naverWorksApiConfig));
        body.add("grant_type", "urn:ietf:params:oauth:grant-type:jwt-bearer");
        body.add("client_id", naverWorksApiConfig.getClientId());
        body.add("client_secret", naverWorksApiConfig.getClientSecret());
        body.add("scope", naverWorksApiConfig.getScope());


        // POST 요청을 보내고 x-www-form-urlencoded 형식으로 데이터를 보냄
        ResponseEntity<NaverWorksOAuthResponseDto> response = restClient.post()
                .uri(url)
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)  // Content-Type 설정
                .body(body)  // Form 데이터를 body에 추가
                .retrieve()
                .toEntity(NaverWorksOAuthResponseDto.class);

        return response.getBody().getAccess_token();
    }

    private NaverWorksApiConfig getConfig(NaverWorksType type) {
        return registryService.get(type);
    }

    // 메시지 전송 (PHP sendMessage 대체)
    public void sendMessage(NaverWorksType type,String token, String userId, String message) {

        String url = String.format("https://www.worksapis.com/v1.0/bots/%s/users/%s/messages", getConfig(type).getBotId(), userId);

        Map<String, Object> content = Map.of("type", "text", "text", message);
        Map<String, Object> requestBody = Map.of("content", content);

        ResponseEntity<Map> response = restClient.post()
                .uri(url)
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .body(requestBody)
                .retrieve()
                .toEntity(Map.class);

        response.getBody();
    }


    // 메시지 전송 (PHP sendMessage 대체)
    public void sendMessages(NaverWorksType type, List<String> userIds, String message) {
        String token = getToken(getConfig(type)); // 한번만 땡겨오면 됨.

        if (token == null) throw new RuntimeException("Naver Works Token Null");

        userIds.forEach(userId -> {
            CompletableFuture.runAsync(() -> {
                this.sendMessage(type, token, userId, message);
            }, executor);
        });
    }

}
