package com.yk.brand.web.controller.api.center.dto;

import com.yk.brand.web.controller.api.records.Path;
import lombok.*;
import java.util.List;
import java.time.OffsetDateTime;
import org.hibernate.annotations.Comment;
import com.yk.brand.entity.Popup;

@Builder
@Getter @ToString
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiCenterPopupResponseDTO {

    @Comment("제목") private String title;
    @Comment("노출 시작일시") private OffsetDateTime startAt;
    @Comment("노출 종료일시") private OffsetDateTime endAt;
    @Comment("하이퍼링크") private String url;
    @Comment("순서") private int orderNumber;
    @Comment("이미지 url") private List<Path> paths;

    public static ApiCenterPopupResponseDTO entityToDto(Popup popup) {
        if(popup.getThumbnail() == null) return null;
        if(!popup.isWithinPeriod()) return null;

        List<Path> paths = popup.getThumbnail()
                .getFiles().stream()
                .map(file -> new Path(file.getOriginalFileName(), file.getPath(), file.getOrderNumber()))
                .toList();

        return ApiCenterPopupResponseDTO.builder()
                .title(popup.getTitle())
                .startAt(popup.getStartAt())
                .endAt(popup.getEndAt())
                .url(popup.getUrlLink())
                .orderNumber(popup.getOrderNumber())
                .paths(paths)
                .build();
    }
}
