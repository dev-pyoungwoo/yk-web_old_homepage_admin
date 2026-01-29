package com.yk.brand.web.controller.api.search.dto;

import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.web.controller.api.board.dto.ApiBoardListResultDto;
import com.yk.brand.web.controller.api.common.dto.ApiCommonCodeResponseDTO;
import lombok.*;
import org.springframework.data.domain.Page;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApiIntegretedSearchResponseDTO {

    /* 업무 분야 */
    private Page<ApiCommonCodeResponseDTO> businessCategories;

    /* 업무사례 */
    private Page<ApiBoardListResultDto> businessCase;

    /* 의뢰인 후기 */
    private Page<ApiBoardListResultDto> reviews;

    /* Q&A 라운지 */
    private Page<ApiBoardListResultDto> qa;

    /* 언론보도 */
    private Page<ApiBoardListResultDto> mediaNews;

    /* 차액 가맹금 */
    private Page<ApiBoardListResultDto> classAction;

    /* 공지사항 */
    private Page<ApiBoardListResultDto> notice;

    public void set(CommonGroupType type, Page<ApiBoardListResultDto> page) {
        switch (type) {
            case BUSINESS_CASE:
                this.businessCase = page;
                break;
            case CLIENT_REVIEW:
                this.reviews = page;
                break;
            case QA:
                this.qa = page;
                break;
            case MEDIA_NEWS:
                this.mediaNews = page;
                break;
            case CLASS_ACTION:
                this.classAction = page;
                break;
            case NOTICE:
                this.notice = page;
                break;
            default:
                throw new IllegalArgumentException("Unknown CommonGroupType: " + type);
        }
    }
}
