package com.yk.brand.web.controller.api.board;

import com.yk.brand.app.board.BoardService;
import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.web.controller.api.board.dto.ApiBlogResultDto;
import com.yk.brand.web.controller.api.board.dto.ApiBoardListResultDto;
import com.yk.brand.web.controller.api.board.dto.ApiBusinessResultDto;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/board/blog")
@Tag(name = "게시판 > 블로그")
public class ApiBlogController {

    private final BoardRepository boardRepository;
    private final BoardService boardService;
    private final String RESULT_KEY = "blog";


    @GetMapping
    @Operation(summary = "블로그 게시글 조회", description = "블로그 전체 조회")
    public ResponseDTO<Map<String, Object>> findBlogs(@PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable,
                                                      @RequestParam(required = false, name = "keyword") String keyword,
                                                      @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {
        Map<String, Object> findPageBlogs = boardService.getBoardPagingData(RESULT_KEY, CommonGroupType.BLOG, pageable, ApiBlogResultDto::entityToDto, keyword, businessCategory);

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(findPageBlogs)
                .build();
    }
    
    @GetMapping("/business/{id}")
    @Transactional
    @Operation(summary = "업무사례 업무분야별 게시글 조회", description = "업무분야별로 게시글을 조회합니다.")
    public ResponseDTO<Map<String, Object>> findBusinessIdSearch(
            @PathVariable("id") Long id,
            @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        Map<String, Object> resultBusiness = new HashMap<>();

        Page<Board> findAll = boardRepository.findByBusinessCategoryIdOrBusinessCategoryParentIdAndTypeAndStatus(id, CommonGroupType.BLOG, UseStatus.ENABLED, pageable);
        resultBusiness.put(RESULT_KEY, findAll.map(ApiBlogResultDto::entityToDto));

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(resultBusiness)
                .build();
    }

    @GetMapping("/{id}")
    @Operation(summary = "블로그 게시글 조회", description = "블로그 단건 게시글을 조회합니다.")
    @Transactional
    public ResponseDTO<Map<String, Object>> findOneBusiness(
            @PathVariable("id") Long id,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {
        Map<String, Object> result = boardService.findOnePrevAndNextGet(RESULT_KEY, id, CommonGroupType.BLOG, ApiBlogResultDto::entityToDtoWithContents, businessCategory);
        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }
}
