package com.yk.brand.web.controller.api.center.dto;

import com.yk.brand.common.entity.FileStore;
import com.yk.brand.entity.Banner;
import com.yk.brand.web.controller.api.records.Path;
import lombok.*;
import org.hibernate.annotations.Comment;

import java.util.HashMap;
import java.util.List;

@Builder
@Getter
@ToString
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiCenterBannerResponseDTO {

    @Comment("제목") private String title;
    @Comment("하이퍼링크") private String urlLink;
    @Comment("pc 배너 이미지") private Path thumbnail;
    @Comment("mo 배너 이미지") private Path thumbnailMobile;
    @Comment("노출 순서") private int orderNumber;

    public static ApiCenterBannerResponseDTO entityToDto(Banner banner) {
        if (banner.getThumbnail() == null) return null;
        if(!banner.isWithinPeriod()) return null;
        HashMap<String, Path> thumbnail = new HashMap<>();
        List<FileStore> files = banner.getThumbnail().getFiles();

        // 모바일 이미지
        files.stream()
                .filter(FileStore::isMobile)
                .findFirst()
                .ifPresent(file ->
                        thumbnail.put("mo", new Path(file.getOriginalFileName(), file.getPath(), file.getOrderNumber()))
                );

        // PC 이미지
        files.stream()
                .filter(file -> !file.isMobile())
                .findFirst()
                .ifPresent(file ->
                        thumbnail.put("pc", new Path(file.getOriginalFileName(), file.getPath(), file.getOrderNumber()))
                );


        return ApiCenterBannerResponseDTO.builder()
                .title(banner.getTitle())
                .urlLink(banner.getUrlLink())
                .thumbnail(thumbnail.get("pc") == null ? null : thumbnail.get("pc"))
                .thumbnailMobile(thumbnail.get("mo") == null ? null : thumbnail.get("mo"))
                .orderNumber(banner.getOrderNumber())
                .build();
    }

}
