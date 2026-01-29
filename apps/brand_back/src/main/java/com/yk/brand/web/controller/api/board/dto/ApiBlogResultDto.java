package com.yk.brand.web.controller.api.board.dto;

import com.yk.brand.common.entity.FileStore;
import com.yk.brand.entity.Board;
import com.yk.brand.web.controller.api.lawyer.dto.ApiLawyerResponseDTO;
import lombok.*;
import org.springframework.util.CollectionUtils;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Builder
@Getter
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiBlogResultDto {
    private Long id;
    private String title;
    private String content;
    private String description;
    private String metaTitle;
    private String metaDescription;
    private String metaKeywords;
    private String thumbnailPath;
    private ApiCommonCodeSimpleDto businessCategory;
    private List<ApiLawyerResponseDTO> lawyers;
    private List<ApiHashTagDto> hashTags;
    private Map<String, String> contents;
    private Map<String, List<ApiBoardBusinessCategoryDto>> businessCategories;
    private boolean pinned;
    private LocalDateTime createdAt;

    public static ApiBlogResultDto entityToDto(Board board) {
        return baseBuilder(board).build();
    }

    /* board_content 포함 */
    public static ApiBlogResultDto entityToDtoWithContents(Board board) {
        Map<String, String> contents = ApiBusinessResultDto.convertContents(board.getContents());
        return baseBuilder(board)
                .contents(contents)
                .build();
    }

    private static ApiBlogResultDtoBuilder baseBuilder(Board board) {
        Map<String, List<ApiBoardBusinessCategoryDto>> groupedCategories = groupBusinessCategories(board);
        FileStore fileStore = extractThumbnailFile(board);

        return ApiBlogResultDto.builder()
                .id(board.getId())
                .businessCategory(ApiCommonCodeSimpleDto.entityToDto(board.getBusinessCategory()))
                .title(board.getTitle())
                .description(board.getDescription())
                .metaTitle(board.getMetaTitle())
                .metaDescription(board.getMetaDescription())
                .metaKeywords(board.getMetaKeywords())
                .thumbnailPath(fileStore != null ? fileStore.getPath() : null)
                .content(board.getContent())
                .lawyers(mapLawyers(board))
                .hashTags(mapHashTags(board))
                .businessCategories(groupedCategories)
                .createdAt(board.getCreatedAt());
    }

    private static Map<String, List<ApiBoardBusinessCategoryDto>> groupBusinessCategories(Board board) {
        return board.getBusinessCategories().stream()
                .map(ApiBoardBusinessCategoryDto::entityToDto)
                .collect(Collectors.groupingBy(
                        ApiBoardBusinessCategoryDto::getParentName,
                        LinkedHashMap::new,
                        Collectors.toList()
                ));
    }

    private static FileStore extractThumbnailFile(Board board) {
        if (board.getThumbnail() == null) {
            return null;
        }
        return CollectionUtils.firstElement(board.getThumbnail().getFiles());
    }

    private static List<ApiLawyerResponseDTO> mapLawyers(Board board) {
        return board.getLawyers().stream()
                .map(mapping -> ApiLawyerResponseDTO.entityToDto(mapping.getLawyer()))
                .toList();
    }

    private static List<ApiHashTagDto> mapHashTags(Board board) {
        return board.getHashTags().stream()
                .map(ApiHashTagDto::hashTagMappingToDto)
                .toList();
    }
}
