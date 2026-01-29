package com.yk.brand.web.controller.api.board;

import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.common.entity.BaseEntity;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.entity.Board;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.admin.board.dto.search.BusinessResponseDto;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashSet;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/board")
@Tag(name = "게시판 > 업무분야")
public class ApiBoardContoller {

    private final BoardRepository boardRepository;

    @GetMapping("/business-list")
    @Operation(summary = "게시판에 등록 되어있는 1차 업무분야 id list", description = "게시판에 등록 되어있는 1차 업무분야 목록을 조회합니다.")
    public ResponseDTO<Set<Long>> findBusiness1DepthList(@RequestParam(required = false, name = "type", defaultValue = "BUSINESS_CATEGORY") CommonGroupType type) {
        Set<CommonCode> findDistinctType = type == CommonGroupType.MEDIA_NEWS ? boardRepository.findDistinctSubTypeCategoryId(type) : boardRepository.findDistinctParentBusinessCategoryId(type);
        return ResponseDTO.<Set<Long>>builder()
                .code(200)
                .message("Success")
                .data(getBusinessCategoryIdsOrderedByOrderNumber(findDistinctType))
                .build();
    }

    @GetMapping("/business-list/{id}")
    @Operation(summary = "게시판에 등록 되어있는 2차 업무분야 id list", description = "게시판에 등록 되어있는 2차 업무분야 목록을 조회합니다.")
    public ResponseDTO<Set<Long>> findBusiness2DepthList(
            @RequestParam(required = false, name = "type", defaultValue = "BUSINESS_CATEGORY") CommonGroupType type,
            @PathVariable("id") Long id
    ) {
        Set<CommonCode> findDistinctType = type == CommonGroupType.MEDIA_NEWS ? boardRepository.findDistinctSubTypeCategoryId(type) : boardRepository.findDistinctBusinessCategoryId(type);
        return ResponseDTO.<Set<Long>>builder()
                .code(200)
                .message("Success")
                .data(getBusinessCategoryIdsOrderedByOrderNumber(findDistinctType.stream()
                        .filter(category -> Objects.equals(category.getParent().getId(), id))
                        .collect(Collectors.toSet()))
                )
                .build();
    }

    @GetMapping("/{id}")
    @Transactional
    @Operation(summary = "게시글 메타태그 조회(단건)", description = "게시글 메타태그 정보를 조회합니다.")
    public ResponseDTO<BusinessResponseDto> findBoardMetaTag(@PathVariable("id") Long id) {
        Board board = boardRepository.findFetchById(id).orElseThrow(EntityNotFoundException::new);

        // TODO 공통 DTO 객체가 없어 임시사용 ( ADMIN 에서도 사용중 )
        BusinessResponseDto result = BusinessResponseDto.toBasicDto(board);

        return ResponseDTO.<BusinessResponseDto>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }

    private Set<Long> getBusinessCategoryIdsOrderedByOrderNumber(Set<CommonCode> commonCodes) {
        if (commonCodes == null) return null;
        return commonCodes.stream()
                .sorted((a, b) -> a.getOrderNumber() - b.getOrderNumber())
                .map(BaseEntity::getId)
                .collect(Collectors.toCollection(LinkedHashSet::new));
    }
}
