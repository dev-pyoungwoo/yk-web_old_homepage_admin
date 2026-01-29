package com.yk.brand.web.controller.admin.center.popup.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.enums.Center;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.entity.Popup;
import com.yk.brand.common.service.file.FileResponseDTO;
import com.yk.brand.web.controller.admin.center_information.dto.CenterInformationResponseDTO;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.List;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PopupResponseDTO {
    @Schema(description = "팝업 일련번호" ,example = "1")
    private Long id;

    @Schema(description = "제목" ,example = "임시 팝업")
    private String title;

    @Setter
    @Schema(description = "노출 센터" ,example = "센터 정보")
    private CenterInformationResponseDTO center;

    @Schema(description = "노출 기간(시작일)" ,example = "2025-03-20 00:00")
    private OffsetDateTime startAt;

    @Schema(description = "노출 기간(종료일)" ,example = "2025-03-23 00:00")
    private OffsetDateTime endAt;

    @Schema(description = "링크" ,example = "https://yklawfirm.co.kr/")
    private String urlLink;

    @Setter
    @Schema(description = "팝업 이미지" ,example = "등록한 이미지 정보")
    private List<FileResponseDTO> thumbnail;

    @Schema(description = "상태(노출여부)" ,example = "ENABLED")
    private UseStatus status;

    @Schema(description = "삭제유무" ,example = "false")
    private boolean deleted;

    @Schema(description = "노출 순서" ,example = "1")
    private int orderNumber;

    @Schema(description = "생성일자" ,example = "2025-03-23 00:00")
    private LocalDateTime createdAt;

    @Schema(description = "생성자" ,example = "1")
    private Long createId;

    @Schema(description = "수정일자" ,example = "2025-03-23 00:00")
    private LocalDateTime updatedAt;

    @Schema(description = "수정자" ,example = "1")
    private Long updateId;

    /**
     * Entity to DTO
     * @param popup
     * @return PopupResponseDTO
     */
    @JsonIgnore
    public static PopupResponseDTO toDTO(Popup popup) {
        return PopupResponseDTO.builder()
                .id(popup.getId())
                .title(popup.getTitle())
                .startAt(popup.getStartAt())
                .endAt(popup.getEndAt())
                .urlLink(popup.getUrlLink())
                .status(popup.getStatus())
                .deleted(popup.isDeleted())
                .orderNumber(popup.getOrderNumber())
                .createId(popup.getCreateId())
                .createdAt(popup.getCreatedAt())
                .updateId(popup.getUpdateId())
                .updatedAt(popup.getUpdatedAt())
                .build();
    }

    /**
     * 별도의 생성자 추가 (thumbnail 제외)
     * Projections.constructor 용 생성자
     */
    public PopupResponseDTO(Long id, String title, CenterInformation center, LocalDateTime startAt, LocalDateTime endAt, String urlLink, UseStatus status, boolean deleted, int orderNumber, LocalDateTime createdAt, Long createId, LocalDateTime updatedAt, Long updateId) {
        this.id = id;
        this.title = title;
        if (center != null) this.center = CenterInformationResponseDTO.toDTO(center);
        this.startAt = startAt.atOffset( OffsetDateTime.now().getOffset());
        this.endAt = endAt.atOffset( OffsetDateTime.now().getOffset());
        this.urlLink = urlLink;
        this.status = status;
        this.deleted = deleted;
        this.orderNumber = orderNumber;
        this.createdAt = createdAt;
        this.createId = createId;
        this.updatedAt = updatedAt;
        this.updateId = updateId;
    }
}
