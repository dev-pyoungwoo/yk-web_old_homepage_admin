package com.yk.brand.web.controller.api.board;

import com.yk.brand.app.board.BoardService;
import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.web.controller.api.board.dto.ApiBoardListResultDto;
import com.yk.brand.web.controller.api.board.dto.ApiBusinessResultDto;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.tags.Tags;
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
@RequestMapping("/v1/board/qa")
@Tag(name = "게시판 > Q&A 라운지")
public class ApiQAController {

    private final BoardRepository boardRepository;
    private final BoardService boardService;
    private final String RESULT_KEY = "qa";

    @GetMapping
    @Transactional
    @Operation(summary = "Q & A 조회", description = "Q & A를 조회합니다.")
    public ResponseDTO<Map<String, Object>> findAllBusiness(
            @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable,
            @RequestParam(required = false, name = "keyword") String keyword,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {
        Map<String, Object> resultBusiness = boardService.getBoardPagingData(RESULT_KEY, CommonGroupType.QA, pageable, ApiBoardListResultDto::entityToDto, keyword, businessCategory);

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(resultBusiness)
                .build();
    }



    @GetMapping("/{id}")
    @Operation(summary = "Q & A 게시글 조회", description = "Q & A를 단건 게시글을 조회합니다.")
    @Transactional
    public ResponseDTO<Map<String, Object>> findOneBusiness(
            @PathVariable("id") Long id,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {
        Map<String, Object> result = boardService.findOnePrevAndNextGet(RESULT_KEY, id, CommonGroupType.QA, ApiBusinessResultDto::entityToDto, businessCategory);

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }

    @GetMapping("/business/{id}")
    @Operation(summary = "Q & A 업무분야별 게시글 조회", description = "업무분야를 기준으로 게시글을 조회합니다.")
    @Transactional
    public ResponseDTO<Map<String, Object>> findBusinessIdSearch(@PathVariable("id") Long id, @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        Map<String, Object> resultBusiness = new HashMap<>();

        Page<Board> findAll = boardRepository.findByBusinessCategoryIdOrBusinessCategoryParentIdAndTypeAndStatus(id, CommonGroupType.QA, UseStatus.ENABLED, pageable);

        resultBusiness.put(RESULT_KEY, findAll.map(ApiBoardListResultDto::entityToDto));

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(resultBusiness)
                .build();
    }
}
