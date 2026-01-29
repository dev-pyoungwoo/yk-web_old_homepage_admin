package com.yk.brand.web.controller.admin.center.banner.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.app.banner.enums.BannerType;
import com.yk.brand.entity.Banner;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.OffsetDateTime;

@Getter
@Builder
@ToString
@AllArgsConstructor
@NoArgsConstructor
public class BannerSaveDTO {

    @NotBlank(message = "제목을 입력해주세요.")
    @Size(max = 200, message = "제목을 200자 미만으로 입력해주세요.")
    @Schema(description = "제목" ,example = "임시 팝업")
    private String title;

    @Schema(description = "상태(노출여부)" ,example = "ENABLED")
    private UseStatus status;

    @Schema(description = "센터 seq" ,example = "1")
    private Long centerSeq;

    @Schema(description = "노출 기간(시작일)" ,example = "2025. 03. 23 00:00")
    private OffsetDateTime startAt;

    @Schema(description = "노출 기간(종료일)" ,example = "2025. 03. 23 00:00")
    private OffsetDateTime endAt;

    @Schema(description = "노출 순서" ,example = "1")
    @Builder.Default
    private int orderNumber=0;

    @Schema(description = "링크" ,example = "https://yklawfirm.co.kr/")
    private String urlLink;

    @Builder.Default
    @Schema(description = "배너 타입" ,example = "FOOTER_STRIP : 하단 띠 배너 / BOARD : 게시판 배너")
    private BannerType bannerType = BannerType.FOOTER_STRIP;

    @JsonIgnore
    public Banner toEntity() {
        return Banner.builder()
                .title(title)
                .orderNumber(orderNumber)
                .status(status)
                .startAt(startAt)
                .endAt(endAt)
                .urlLink(urlLink)
                .bannerType(bannerType)
                .build();
    }

}
