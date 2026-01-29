package com.yk.brand.app.counselor;

import com.yk.brand.app.api.naver_works.core.NaverWorksType;
import com.yk.brand.entity.Counselor;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record SaveCounselor(@NotBlank(message = "이름은 필수입니다.") String name,
                            @NotBlank(message = "Email은 필수입니다.") String email,
                            @NotBlank(message = "핸드폰 번호는 필수입니다.") String phone,
                            @NotNull(message = "웍스 발송 타입은 필수입니다.") NaverWorksType type){
    public Counselor createCounselor(){
        return Counselor.builder()
                .name(name)
                .email(email)
                .phone(phone)
                .type(type)
                .build();
    }
}
