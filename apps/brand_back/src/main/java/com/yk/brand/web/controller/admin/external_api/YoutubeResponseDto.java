package com.yk.brand.web.controller.admin.external_api;

import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.yk.brand.entity.Youtube;
import lombok.AccessLevel;

@Builder
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class YoutubeResponseDto {
    private Long id;
    private String pinned;
    private String mainRaw;
    private String subRaw;
    private String subRaw1;
    private String subRaw2;

    public static YoutubeResponseDto of(Youtube youtube) {
        return YoutubeResponseDto.builder()
            .id(youtube.getId())
            .pinned(youtube.getPinned())
            .mainRaw(youtube.getMainRaw())
            .subRaw(youtube.getSubRaw())
            .subRaw1(youtube.getSubRaw1())
            .subRaw2(youtube.getSubRaw2())
            .build();
    }
}

