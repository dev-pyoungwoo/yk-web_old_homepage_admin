package com.yk.brand.web.controller.admin.center_information.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Sns;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;
import org.springframework.web.multipart.MultipartFile;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SnsSaveDTO {

    @Schema(description = "SNS seq", example = "1")
    private Long id;

    @Schema(description = "구분", example = "카카오톡, 네이버, 인스타그램")
    private String snsType;

    @Schema(description = "url", example = "https://yklawfirm.co.kr/")
    private String url;

    @Schema(description = "SNS 아이콘 (예: sns-icon.png)")
    private MultipartFile icon;

    @Builder.Default @Schema(description = "노출 순서")
    private int orderNumber = 0;

    @JsonIgnore
    public Sns toEntity(CenterInformation center) {
        return Sns.builder()
                .snsType(snsType)
                .url(url)
                .orderNumber(orderNumber)
                .center(center)
                .build();
    }

}
