package com.yk.brand.web.controller.api.board.export;


import com.yk.brand.entity.Board;
import com.yk.brand.entity.BusinessProcess;
import com.yk.brand.entity.Lawyer;
import com.yk.brand.entity.mapping.BoardBusinessCategory;
import com.yk.brand.entity.mapping.BoardHashTag;
import com.yk.brand.entity.mapping.LawyerCase;
import com.yk.brand.enums.BoardProcessStep;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.Comment;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

import static com.yk.brand.web.controller.api.board.dto.ApiBusinessResultDto.convertContents;

@Builder
@Getter
@Setter
public class JsonBoardDto {
    private Long id;
    private String title;
    private String result;
    private String description;
    private String metaTitle;
    private String metaDescription;
    private String metaKeywords;
    private String content;
    private boolean pinned;
    private String subTitle;
    private String thumbnailPath;
    private List<ApiFileDto> thumbnails;
    private List<ApiBoardJsonLawyerDto> lawyers;
    private ApiSimpleCommonCodeDto businessCategory;
    private ApiSimpleCommonCodeDto subType;
    private List<ApiSimpleCommonCodeDto> businessCategories;
    private List<ApiHashTag> hashTags;
    private Map<String,String> contents;
    private Long centerSeq;
    private List<ApiBusinessProcess> businessProcess;
//    @Comment("분사무소 정보") private ApiCompanyDto branchInformation;
    @Comment("분사무소 정보") private Long branchInformationId;
    @Comment("진행상태") private BoardProcessStep processStep;
    @Comment("언론보도 작성일") private LocalDateTime publishedAt;


    
    public static JsonBoardDto entityToDto(Board board , Function<String, List<ApiSimpleCommonCodeDto>> lawyerJsonToCode) {
        JsonBoardDto dto = JsonBoardDto.builder()
                .id(board.getId())
                .title(board.getTitle())
                .result(board.getResult())
                .description(board.getDescription())
                .metaTitle(board.getMetaTitle())
                .metaDescription(board.getMetaDescription())
                .metaKeywords(board.getMetaKeywords())
                .content(board.getContent())
                .pinned(board.isPinned())
                .subTitle(board.getSubTitle())
                .thumbnailPath(board.getThumbnailPath())
                .businessCategory(ApiSimpleCommonCodeDto.entityToDto(board.getBusinessCategory()))
                .subType(ApiSimpleCommonCodeDto.entityToDto(board.getSubType()))
                .centerSeq(board.getCenterSeq())
                .branchInformationId(board.getBranchInformation() == null ? null : board.getBranchInformation().getId())
                .publishedAt(board.getPublishedAt() == null ? board.getCreatedAt() : board.getPublishedAt())
                .processStep(board.getProcessStep())
                .build();

        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
        List<Lawyer> list = board.getLawyers().stream().map(LawyerCase::getLawyer).filter(lawyer -> lawyer.isActive(now)).toList();
        dto.setThumbnails(ApiFileDto.dto(board.getThumbnail()));
        dto.setLawyers(ApiBoardJsonLawyerDto.dto(list, lawyerJsonToCode));
        dto.setBusinessCategories(ApiSimpleCommonCodeDto.entityToDto(board.getBusinessCategories().stream().map(BoardBusinessCategory::getBusinessCategory).toList()));
        List<ApiHashTag> hashtags = board.getHashTags().stream().map(BoardHashTag::getHashTag).map((ApiHashTag::dto)).toList();
        dto.setHashTags(hashtags);

        dto.setContents(convertContents(board.getContents()));

        return dto;
    }

}

