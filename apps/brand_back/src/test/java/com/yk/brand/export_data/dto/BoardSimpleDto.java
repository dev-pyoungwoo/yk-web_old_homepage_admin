package com.yk.brand.export_data.dto;

import com.yk.brand.entity.Board;
import com.yk.brand.entity.HashTag;
import com.yk.brand.entity.mapping.BoardBusinessCategory;
import com.yk.brand.entity.mapping.BoardContent;
import com.yk.brand.entity.mapping.BoardHashTag;
import com.yk.brand.entity.mapping.LawyerCase;

import java.util.ArrayList;
import java.util.List;

public record BoardSimpleDto(
        String title,
        String result,
        String description,
        String metaTitle,
        String metaDescription,
        String metaKeywords,
        String content,
        long hit,
        boolean pinned,
        String subTitle,
        String engId,
        String thumbnailPath,
        List<FileSimpleDto> fileSimpleDto,
        List<LawyerInfoSimpleDto> lawyer,
        CommonSimpleDto businessCategory,
        CommonSimpleDto subType,
        List<CommonSimpleDto> businessCategories,
        List<String> hashtag,
        List<String> contents,
        String branchName
) {

    public static BoardSimpleDto toDto(Board board) {

        List<FileSimpleDto> list = board.getThumbnail() == null ?  new ArrayList<>() : board.getThumbnail().getFiles().stream().map(FileSimpleDto::toDto).toList();
        List<LawyerInfoSimpleDto> lawyers = board.getLawyers() == null ? new ArrayList<>() : board.getLawyers().stream().map(LawyerCase::getLawyer).map(LawyerInfoSimpleDto::toDto).toList();
        List<CommonSimpleDto> businessCategories1 = board.getBusinessCategories() == null ? new ArrayList<>() : board.getBusinessCategories().stream().map(BoardBusinessCategory::getBusinessCategory).map(CommonSimpleDto::of).toList();
        List<String> hashtag1 = board.getHashTags() == null ? new ArrayList<>() : board.getHashTags().stream().map(BoardHashTag::getHashTag).map(HashTag::getKeyword).toList();
        List<String> contents1 = board.getContents() == null ? new ArrayList<>() : board.getContents().stream().map(BoardContent::getValue).toList();
        String branchName1 = board.getBranchInformation() == null ? "" : board.getBranchInformation().getBranchName();
        return new BoardSimpleDto(
                board.getTitle(),
                board.getResult(),
                board.getDescription(),
                board.getMetaTitle(),
                board.getMetaDescription(),
                board.getMetaKeywords(),
                board.getContent(),
                board.getHit(),
                board.isPinned(),
                board.getSubTitle(),
                board.getEngId(),
                board.getThumbnailPath(),
                list,
                lawyers,
                CommonSimpleDto.of(board.getBusinessCategory()),
                CommonSimpleDto.of(board.getSubType()),
                businessCategories1,
                hashtag1,
                contents1,
                branchName1
        );
    }
}
