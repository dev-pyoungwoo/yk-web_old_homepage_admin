package com.yk.brand.web.controller.api.board.dto;

import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.common.entity.FileStore;
import com.yk.brand.embedded.ImageFile;
import com.yk.brand.entity.Board;
import com.yk.brand.enums.BoardProcessStep;
import com.yk.brand.web.controller.api.lawyer.dto.ApiLawyerResponseDTO;
import lombok.*;
import org.springframework.util.CollectionUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiBoardListResultDto {

    private Long id;
    @Setter private Long no; // 2025-10-23 공지사항 리스트에 no 추가로 작업
    private String title;
    private String suffix;
    private String content;
    private String description;
    private String result;
    private String metaTitle;
    private String metaDescription;
    private String metaKeywords;
    private String thumbnailPath;
    @Setter private ApiCommonCodeSimpleDto subType;
    private ApiCommonCodeSimpleDto businessCategory;
    private Map<String, String> contents;
    private List<ApiLawyerResponseDTO> lawyers;
    private boolean pinned;
    private LocalDateTime createdAt;
    private BoardProcessStep processStep;
    private String processStepName;
    private ImageFile thumbnail;

    public static String getThumbnailPath(Board board) {
        FileGroup fileGroup = board.getThumbnail();
        if (fileGroup != null) {
            if(!CollectionUtils.isEmpty(fileGroup.getFiles())) {
                return fileGroup.getFiles().getFirst().getPath();
            }
        }

        return board.getThumbnailPath() != null ? board.getThumbnailPath() : "";
    }

    public static ApiBoardListResultDto entityToDto(Board board) {
        Map<String, String> contents = ApiBusinessResultDto.convertContents(board.getContents());
        ImageFile thumbnail = ImageFile.getBoardThumbnail(board);

        return ApiBoardListResultDto.builder()
                .id(board.getId())
                .title(board.getTitle())
                .suffix(board.getSubTitle())
                .description(board.getDescription())
                .metaTitle(board.getMetaTitle())
                .metaDescription(board.getMetaDescription())
                .metaKeywords(board.getMetaKeywords())
                .thumbnailPath(getThumbnailPath(board))
                .pinned(board.isPinned())
                .contents(contents)
                .result(board.getResult())
                .businessCategory(board.getBusinessCategory() != null ? ApiCommonCodeSimpleDto.entityToDto(board.getBusinessCategory()) : null)
                .processStep(board.getProcessStep())
                .processStepName(board.getProcessStep() != null ? board.getProcessStep().getLabel() : null)
                .createdAt(board.getCreatedAt())
                .thumbnail(thumbnail) // 이미지 파일이 있는경우
                .build();
    }

    public static ApiBoardListResultDto subTypeToDto(Board board) {
        ApiBoardListResultDto apiBoardListResultDto = entityToDto(board);
        apiBoardListResultDto.setSubType(ApiCommonCodeSimpleDto.entityToDto(board.getSubType()));
        return apiBoardListResultDto;
    }

    /**
     * content 제외한 convert function
     * @param board :: 게시글
     */
    public static ApiBoardListResultDto emptyContentToDTO(Board board) {
        return ApiBoardListResultDto.builder()
                .id(board.getId())
                .title(board.getTitle())
                .suffix(board.getSubTitle())
                .description(board.getDescription())
                .pinned(board.isPinned())
                .result(board.getResult())
                .businessCategory(board.getBusinessCategory() != null ? ApiCommonCodeSimpleDto.entityToDto(board.getBusinessCategory()) : null)
                .processStep(board.getProcessStep())
                .processStepName(board.getProcessStep() != null ? board.getProcessStep().getLabel() : null)
                .lawyers(board.getLawyers() == null ? null : board.getLawyers().stream().map(mapping -> ApiLawyerResponseDTO.entityToDto(mapping.getLawyer())).toList())
                .createdAt(board.getCreatedAt())
                .build();
    }

    // TODO CONTENT CONVERT
    public static ApiBoardListResultDto lawyerToDto(Board board) {
        return ApiBoardListResultDto.builder()
                .id(board.getId())
                .title(board.getTitle())
                .suffix(board.getSubTitle())
                .description(board.getDescription())
                .pinned(board.isPinned())
                .result(board.getResult())
                .businessCategory(board.getBusinessCategory() != null ? ApiCommonCodeSimpleDto.entityToDto(board.getBusinessCategory()) : null)
                .lawyers(board.getLawyers() == null ? null : board.getLawyers().stream().map(mapping -> ApiLawyerResponseDTO.entityToDto(mapping.getLawyer())).toList())
                .createdAt(board.getCreatedAt())
                .build();
    }
}
