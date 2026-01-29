package com.yk.brand.web.controller.admin.center_information.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.enums.Center;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CenterInformationUpdateDTO {

    @Schema(description = "센터 이름", example = "브랜드 사이트")
    private String centerName;

    @Size(max = 500, message = "설명을 500자 이하로 작성해주세요.")
    @Schema(description = "센터설명", example = "브랜드 사이트입니다.")
    private String description;

    @Size(max = 500, message = "URL을 500자 이하로 작성해주세요.")
    @Schema(description = "domain URL", example = "https://yklawfirm.co.kr/")
    private String domainLink;

    @Schema(description = "상태(사용여부)", example = "ENABLED")
    @Builder.Default
    private UseStatus status = UseStatus.ENABLED;

    @Schema(description = "노출순서", example = "1")
    private int orderNumber;

    @Schema(description = "카카오톡 URL", example = "https://pf.kakao.com/_xfZNgG")
    private String kakaoUrlLink;

    @Schema(description = "공통코드(업무분야) seq", example = "1")
    private Long businessCategoryId;

    @Setter
    @Schema(description = "sns 정보 목록")
    private List<SnsSaveDTO> snsList = new ArrayList<>();

    @Schema(description = "SEO 정보")
    private String meta;

    /**
     * DTO TO ENTITY
     */
    @JsonIgnore
    public CenterInformation toEntity() {
        return CenterInformation.builder()
                .centerName(centerName)
                .businessCategoryId(businessCategoryId)
                .status(status)
                .orderNumber(orderNumber)
                .description(description)
                .domainLink(domainLink)
                .kakaoUrlLink(kakaoUrlLink)
                .meta(meta)
                .build();
    }

}
