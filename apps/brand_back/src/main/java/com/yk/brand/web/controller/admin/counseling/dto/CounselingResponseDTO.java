package com.yk.brand.web.controller.admin.counseling.dto;


import com.fasterxml.jackson.annotation.JsonFormat;
import com.yk.brand.entity.Counseling;
import com.yk.brand.enums.CounselingPageType;
import com.yk.brand.enums.CounselingStatus;
import com.yk.brand.enums.CounselingType;
import com.yk.brand.enums.RegionCode;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Lob;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.hibernate.annotations.Comment;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;

@Builder
@AllArgsConstructor
@NoArgsConstructor( access = AccessLevel.PROTECTED)
@Getter
@Setter
@ToString
public class CounselingResponseDTO {
    @Schema(description = "상담 ID", example = "1")
    private Long id;

    @Schema(description = "상담 페이지 종류", example = "COUNSELING_PAGE")
    @Enumerated(EnumType.STRING)
    private CounselingPageType counselingPageType;

    @Schema(description = "지역", example = "SEOUL")
    @Enumerated(EnumType.STRING)
    private RegionCode regionCode; //지역

    @Schema(description = "상담 방식", example = "REALTIME")
    @Enumerated(EnumType.STRING)
    private CounselingType counselingType; //상담 방식 ex) 1:1상담, 화상 상담, 전화 상담 등등

    @Schema(description = "상담 상태", example = "PENDING")
    @Enumerated(EnumType.STRING)
    private CounselingStatus counselingStatus; //상담 상태 ex) 대기중, 예약완료, 부재 등등

    @Schema(description = "메뉴 아이디", example = "1")
    private Long menuId; //메뉴 아이디

    @Schema(description = "이름", example = "홍길동")
    @NotBlank(message = "이름은 필수 입력값입니다.")
    private String name;

    @Schema(description = "내용", example = "친구한테 사기 당했는데 따로 서류상으로 작성한건 없습니다ㅜㅜ")
    @NotBlank(message = "내용은 필수 입력값입니다.")
    private String content;

    @Schema(description = "전화번호", example = "010-1234-1234")
    @NotBlank(message = "전화번호는 필수 입력값입니다.")
    private String phone;

    @Schema(description = "상담 업무 타입(업무분야?) 1차", example = "100")
    private Long businessParentId;

    @Schema(description = "상담 업무 타입(업무분야?) 2차", example = "570")
    private Long businessChildId;

    @Schema(description = "게시판 상세 페이지 아이디", example = "570")
    private Long boardId;

    @Schema(description = "개인정보 보호 동의", example = "Y")
    @NotBlank(message = "개인정보 동의 여부는 필수입니다.")
    private String privacy;

    @Schema(description = "문의페이지", example = "www.yklawfirm.com/counseling/request")
    private String url;

    @Schema(description = "문의 코드(기존 시스템 확인 필요)", example = "변호사_25_배인구_258")
    private String code;

    @Schema(description = "유입경로", example = "https://yklawfirm.co.kr/crime/views/story/review_view?seq=55682")
    private String inflowPath;

    @Schema(description = "결제금액", example = "10000000000")
    private Long price;

    @Schema(description = "상담사", example = "상담사명")
    private String counselorName;

    @Schema(description = "신청일시", example = "신청일시")
    private ZonedDateTime requestDateTime;

    @Lob
    @Comment("메모")
    private String memo;

    public CounselingResponseDTO(Counseling counseling) {
        this.id = counseling.getId();
        this.counselingPageType = counseling.getCounselingPageType();
        this.regionCode = counseling.getRegionCode();
        this.counselingType = counseling.getCounselingType();
        this.counselingStatus = counseling.getCounselingStatus();
        this.menuId = counseling.getUserMenu() != null ? counseling.getUserMenu().getId() : null;
        this.name = counseling.getName();
        this.content = counseling.getContent();
        this.phone = counseling.getPhone();
        this.businessParentId = counseling.getBusinessParentId() != null ? counseling.getBusinessParentId().getId() : null;
        this.businessChildId = counseling.getBusinessChildId() != null ? counseling.getBusinessChildId().getId() : null;
        this.boardId = counseling.getBoard() != null ? counseling.getBoard().getId() : null;
        this.privacy = counseling.getPrivacy();
        this.url = counseling.getUrl();
        this.code = counseling.getCode();
        this.inflowPath = counseling.getInflowPath();
        this.price = counseling.getPrice();
        this.counselorName = counseling.getCounselorName();
        this.requestDateTime = counseling.getCreatedAt().atZone(ZoneId.of("UTC"));
        this.memo = counseling.getMemo();
    }


}