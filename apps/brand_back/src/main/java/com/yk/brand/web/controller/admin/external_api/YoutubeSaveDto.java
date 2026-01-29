package com.yk.brand.web.controller.admin.external_api;

import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import jakarta.validation.constraints.NotBlank;
import lombok.AccessLevel;
import com.yk.brand.entity.Youtube;
import org.hibernate.annotations.Comment;


@Builder
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class YoutubeSaveDto {

    @Comment("고정영상")
    private String pinned;

    @Comment("법무법인")
    @NotBlank(message = "법무법인 채널 정보는 필수 입력 항목입니다.")
    private String mainRaw;

    @Comment("법률라운지")
    @NotBlank(message = "법률라운지 채널 정보는 필수 입력 항목입니다.")
    private String subRaw;

    @Comment("도로왕 김지훈 변호사")
    @NotBlank(message = "도로왕 김지훈 변호사 채널 정보는 필수 입력 항목입니다.")
    private String subRaw1;

    @Comment("로이어랜드")
    @NotBlank(message = "로이어랜드 채널 정보는 필수 입력 항목입니다.")
    private String subRaw2;

    public Youtube toEntity() {
        return Youtube.builder()
            .pinned(pinned)
            .mainRaw(mainRaw)
            .subRaw(subRaw)
            .subRaw1(subRaw1)
            .subRaw2(subRaw2)
            .build();
    }
}
