package com.yk.brand.web.controller.api.lawyer.dto;

import com.yk.brand.web.controller.admin.lawyer.dto.BackgroundDTO;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.util.Set;

@Builder
@AllArgsConstructor
@NoArgsConstructor( access = AccessLevel.PROTECTED)
@Getter
@Setter
@ToString
@Data
@Schema(description = "변호사 상세 약력, 논문 및 저서, 수상실적, 인사말 JSON 데이터로 받음")
public class ApiBackgroundDTO {
    @Schema(description = "인사말 요약", example = "안녕하세요, 변호사입니다.")
    private String greetingSummary;

    @Schema(description = "세부 내용", example = "저는 법률상담 및 자문 분야의 전문가입니다.")
    private String greetingDetails;

    @Schema(description = "학력", example = "서울대학교 법학과 졸업")
    private String academic;

    @Schema(description = "경력", example = "10년 이상 법률 자문 및 소송 수행 경험")
    private String career;

    @Schema(description = "주요 업무 실적", example = "다수의 기업 자문 및 주요 승소 판결")
    private String performance;

    @Schema(description = "논문 및 저서", example = "이혼과 실질과세의 원칙-대법원 2017.9.12. 판결")
    private String researchPapersAndPublications;

    @Schema(description = "수상 실적", example = "베스트 변호사상 2020")
    private String awardsAndHonors;

    @Schema(description = "자격 취득", example = "변호사 자격증 취득 (2008)")
    private String qualification;

    public static ApiBackgroundDTO entityToDto(BackgroundDTO backgroundDTO, Set<Long> business) {
        return ApiBackgroundDTO.builder()
                .greetingSummary(backgroundDTO.getGreetingSummary())
                .greetingDetails(backgroundDTO.getGreetingDetails())
                .academic(backgroundDTO.getAcademic())
                .career(backgroundDTO.getCareer())
                .performance(backgroundDTO.getPerformance())
                .researchPapersAndPublications(backgroundDTO.getResearchPapersAndPublications())
                .awardsAndHonors(backgroundDTO.getAwardsAndHonors())
                .qualification(backgroundDTO.getQualification())
                .build();
    }
}

