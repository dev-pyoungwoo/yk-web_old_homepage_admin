package com.yk.brand.app.api.naver_works;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

import java.util.List;

@Getter @Setter
@ToString
public class NaverWorksBotSendDto {
    @NotBlank(message = "Message 필수입니다.")
    private String message;

    private List<String> emails;
}
