package com.yk.brand.web.controller.admin.center.popup.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.Popup;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.OffsetDateTime;

@Getter @Setter
@Builder
@ToString
@AllArgsConstructor
@NoArgsConstructor
public class PopupUpdateDTO {
    @NotBlank(message = "제목을 입력해주세요.")
    @Size(max = 200, message = "제목을 200자 미만으로 입력해주세요.")
    @Schema(description = "제목" ,example = "임시 팝업")
    private String title;

    @Schema(description = "센터 seq" ,example = "{센터정보}")
    private Long centerSeq;

    @Schema(description = "노출 기간(시작일)" ,example = "2025-03-20 00:00")
    private OffsetDateTime startAt;

    @Schema(description = "노출 기간(종료일)" ,example = "2025-03-23 00:00")
    private OffsetDateTime endAt;

    @Schema(description = "상태(노출여부)" ,example = "ENABLED")
    private UseStatus status;

    @Schema(description = "링크" ,example = "https://yklawfirm.co.kr/")
    private String urlLink;

    @Schema(description = "팝업 이미지" ,example = "base64String")
    private String imageBase64;

    @Schema(description = "노출 순서" ,example = "1")
    private int orderNumber;

    /**
     * DTO TO ENTITY
     *
     * @return popup
     */
    @JsonIgnore
    public Popup toEntity() {
        return Popup.builder()
                .title(title)
                .startAt(startAt)
                .endAt(endAt)
                .urlLink(urlLink)
                .status(status)
                .orderNumber(orderNumber)
                .build();
    }
}
