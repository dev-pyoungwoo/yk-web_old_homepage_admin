package com.yk.brand.web.controller.api.counseling.dto;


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
import jakarta.validation.constraints.NotNull;
import lombok.*;
import org.hibernate.annotations.Comment;

@Builder
@AllArgsConstructor
@NoArgsConstructor( access = AccessLevel.PROTECTED)
@Getter
@Setter
@ToString
@Schema(name = "ApiCounselingInsertDTO", description = "상담신청 DTO 필드")
public class ApiCounselingInsertDTO {

    @Schema(description = "상담 페이지 종류", example = "COUNSELING_PAGE")
    @NotNull(message = "상담 페이지 종류(타입)값은 필수 입력값입니다.")
    @Enumerated(EnumType.STRING)
    private CounselingPageType counselingPageType;

    @Schema(description = "지역", example = "SEOUL")
    @Enumerated(EnumType.STRING)
    private RegionCode regionCode; //지역

    @Schema(description = "상담 타입", example = "REALTIME")
    @Enumerated(EnumType.STRING)
    @NotNull(message = "상담 방식값은 필수 입력값입니다.")
    private CounselingType counselingType; //상담 방식 ex) 1:1상담, 화상 상담, 전화 상담 등등

//    @Schema(description = "상담 상태", example = "PENDING")
//    @Enumerated(EnumType.STRING)
//    private CounselingStatus counselingStatus; //상담 상태 ex) 대기중, 예약완료, 부재 등등

    @Schema(description = "메뉴 아이디", example = "1")
    @NotNull(message = "메뉴값은 필수 입력값입니다.")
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
    @NotNull(message = "상담 업무 타입은 필수 입력값입니다.")
    private Long businessParentId;

//    @Schema(description = "상담 업무 타입(업무분야?) 2차", example = "570")
//    private Long businessChildId;

    @Schema(description = "게시판 상세 페이지 아이디", example = "570")
    private Long boardId;

    @Schema(description = "개인정보 보호 동의", example = "Y")
    @NotBlank(message = "개인정보 동의 여부는 필수값입니다.")
    private String privacy;

    @Schema(description = "문의페이지", example = "www.yklawfirm.com/counseling/request")
    private String url;

    @Schema(description = "문의 코드(기존 시스템 확인 필요)", example = "변호사_25_배인구_258")
    private String code;

    @Schema(description = "유입경로", example = "https://yklawfirm.co.kr/crime/views/story/review_view?seq=55682")
    private String inflowPath;

//    @Schema(description = "결제금액", example = "10000000000")
//    private Long price;

//    @Lob
//    @Comment("메모")
//    private String memo;

    public Counseling createEntity(){
        return Counseling.builder()
                .counselingPageType(counselingPageType)
                .regionCode(regionCode)
                .counselingType(counselingType)
//                .counselingStatus(counselingStatus)
//                .menuId(menuId)
                .name(name)
                .content(content)
                .phone(phone)
                .privacy(privacy)
                .url(url)
                .code(code)
                .inflowPath(inflowPath)
//                .price(price)
//                .memo(memo)
                .build();
    }

}
