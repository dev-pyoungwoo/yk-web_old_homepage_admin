package com.yk.brand.web.controller.admin.center_information.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.common.service.file.FileResponseDTO;
import com.yk.brand.entity.Sns;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SnsResponseDTO {

    @Schema(description = "구분", example = "카카오톡, 네이버, 인스타그램")
    private String snsType;

    @Schema(description = "url", example = "https://yklawfirm.co.kr/")
    private String url;

    @Setter
    @Schema(description = "SNS 아이콘 (예: sns-icon.png)")
    private FileResponseDTO icon;

    @Builder.Default @Schema(description = "노출 순서")
    private int orderNumber = 0;

    @JsonIgnore
    public static SnsResponseDTO toDTO(Sns sns) {
        return SnsResponseDTO.builder()
                .snsType(sns.getSnsType())
                .url(sns.getUrl())
                .orderNumber(sns.getOrderNumber())
                .build();
    }

}
