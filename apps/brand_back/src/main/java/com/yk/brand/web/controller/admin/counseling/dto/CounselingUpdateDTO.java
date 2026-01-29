package com.yk.brand.web.controller.admin.counseling.dto;


import com.yk.brand.entity.Counseling;
import com.yk.brand.enums.CounselingStatus;
import com.yk.brand.enums.CounselingType;
import com.yk.brand.enums.RegionCode;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Column;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Lob;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.hibernate.annotations.Comment;

@Builder
@AllArgsConstructor
@NoArgsConstructor( access = AccessLevel.PROTECTED)
@Getter
@Setter
@ToString
public class CounselingUpdateDTO {

    @Schema(description = "지역", example = "PENDING")
    @Enumerated(EnumType.STRING)
    private RegionCode regionCode; //지역

    @Schema(description = "상담 타입", example = "PENDING")
    @Enumerated(EnumType.STRING)
    private CounselingType counselingType; //상담 방식 ex) 1:1상담, 화상 상담, 전화 상담 등등

    @Schema(description = "상담 상태", example = "PENDING")
    @Enumerated(EnumType.STRING)
    private CounselingStatus counselingStatus; //상담 상태 ex) 대기중, 예약완료, 부재 등등

    @Schema(description = "유입 경로", example = "네이버")
    private Long menuId; //유입경로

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

    @Schema(description = "유입경로", example = "https://yklawfirm.co.kr/crime/views/story/review_view?seq=55682")
    private String inflowPath;

    @Schema(description = "상담사", example = "동길홍")
    private String counselorName;

    @Lob
    @Column(columnDefinition = "TEXT")
    @Comment("메모")
    private String memo;

    public Counseling createEntity(){
        return Counseling.builder()
//                .counselingPageType(counselingPageType)
                .regionCode(regionCode)
                .counselingType(counselingType)
                .counselingStatus(counselingStatus)
                .inflowPath(inflowPath)
                .counselorName(counselorName)
//                .menuId(menuId)
//                .name(name)
//                .content(content)
//                .phone(phone)
//                .privacy(privacy)
//                .price(price)
                .memo(memo)
                .build();
    }

}
