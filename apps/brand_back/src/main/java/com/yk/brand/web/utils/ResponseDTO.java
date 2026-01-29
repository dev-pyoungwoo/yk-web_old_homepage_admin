package com.yk.brand.web.utils;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "공통 응답 구조")
public class ResponseDTO<T> {
    private T data;

    @Schema(description = "응답 메시지", example = "Success")
    private String message;

    @Schema(description = "Code", example = "200")
    private int code;

    @Builder.Default
    @Schema(description = "응답 시간", example = "2024-03-27T14:20:52.026425")
    LocalDateTime timeStamp = LocalDateTime.now();
}