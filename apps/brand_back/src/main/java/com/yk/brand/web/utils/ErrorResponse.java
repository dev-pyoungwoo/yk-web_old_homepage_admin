package com.yk.brand.web.utils;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;


/**
 *  2025.02.07 작업자 : 최민기
 *  에러시 반환하는 공통 응답 구조 생성
 *  errorCode : 에러코드
 *  message : 에러 메세지
 *  timestamp : 발생시간
 *  details : 상세 정보( 예 : 필드 검증 오류 메세지 )
 */
@Data
@Builder
@Schema(description = "Error Response DTO")
public class ErrorResponse {
    @Schema(description = "Error code")
    private int errorCode;
    @Schema(description = "Error message")
    private String message;

    @Builder.Default
    @Schema(description = "Timestamp")
    LocalDateTime timeStamp = LocalDateTime.now();

    @Schema(description = "Detailed error information")
    private List<String> details;
}