package com.yk.brand.web.controller.api.board.dto;

import com.yk.brand.entity.Board;
import com.yk.brand.entity.mapping.BoardContent;
import lombok.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiBusinessResultDto {

    private Long id;
    private Long businessCategoryId;
    private String title;
    private String subTitle;
    private String suffix;
    private String metaTitle;
    private String metaDescription;
    private String metaKeywords;
    private ApiCommonCodeSimpleDto subType;
    private LocalDateTime createdAt;
    private Map<String, String> contents;
    private Map<String, List<ApiBoardBusinessCategoryDto>> businessCategories;
    private List<ApiHashTagDto> hashTags;
    private String result;
    private Long centerSeq;
    @Setter private List<ApiBoardLawyerDto> lawyers;

    public static ApiBusinessResultDto subInfoToDto(Board board) {
        return ApiBusinessResultDto.builder()
                .id(board.getId())
                .businessCategoryId(board.getBusinessCategory().getId())
                .title(board.getTitle())
                .result(board.getResult())
                .createdAt(board.getCreatedAt())
                .build();
    }

    public static ApiBusinessResultDto entityToDto(Board board) {
        Map<String, String> contents = convertContents(board.getContents());

        Map<String, List<ApiBoardBusinessCategoryDto>> result = board.getBusinessCategories().stream()
                .map(ApiBoardBusinessCategoryDto::entityToDto)
                .collect(Collectors.groupingBy(
                        ApiBoardBusinessCategoryDto::getParentName,
                        LinkedHashMap::new,  // LinkedHashMap -> 정렬 순서보장
                        Collectors.collectingAndThen(
                                Collectors.toList(),
                                list -> list.stream() // 정렬(오름차순)
                                        .toList()
                        )
                ));


        return ApiBusinessResultDto.builder()
                .id(board.getId())
                .businessCategoryId(board.getBusinessCategory() == null ? null : board.getBusinessCategory().getId())
                .subType(board.getSubType() == null ? null : ApiCommonCodeSimpleDto.entityToDto(board.getSubType()))
                .title(board.getTitle())
                .subTitle(board.getSubTitle())
                .suffix(board.getSubTitle())
                .centerSeq(board.getCenterSeq())
                .metaTitle(board.getMetaTitle())
                .metaDescription(board.getMetaDescription())
                .metaKeywords(board.getMetaKeywords())
                .businessCategories(result)
                .contents(contents)
                .lawyers(board.getLawyers().stream()
                        .sorted((o1, o2) -> Math.toIntExact(o1.getId() - o2.getId()))
                        .map(mapping -> ApiBoardLawyerDto.entityToDto(mapping.getLawyer()))
                        .toList()
                )
                .hashTags(board.getHashTags().stream().map(ApiHashTagDto::hashTagMappingToDto).toList())
                .result(board.getResult())
                .createdAt(board.getCreatedAt())
                .build();
    }

    public static Map<String, String> convertContents(Collection<BoardContent> contents) {
        Map<String, String> result = new HashMap<>();
        for (BoardContent content : contents) {
            result.put(toCamelCase(content.getKey().toString()), content.getValue());
        }
        return result;
    }

    // Enum 키를 Camel Case로 변환하는 메서드
    public static String toCamelCase(String enumKey) {
        if (enumKey == null || enumKey.isEmpty()) {
            return enumKey; // null 또는 빈 값이면 그대로 반환
        }

        // 언더스코어로 나누어서 처리
        String[] parts = enumKey.toLowerCase().split("_");
        StringBuilder camelCase = new StringBuilder(parts[0]); // 첫 단어는 소문자로

        for (int i = 1; i < parts.length; i++) {
            if (!parts[i].isEmpty()) {
                camelCase.append(Character.toUpperCase(parts[i].charAt(0))) // 첫 글자 대문자
                        .append(parts[i].substring(1)); // 나머지 소문자 그대로 추가
            }
        }

        return camelCase.toString();
    }

}
