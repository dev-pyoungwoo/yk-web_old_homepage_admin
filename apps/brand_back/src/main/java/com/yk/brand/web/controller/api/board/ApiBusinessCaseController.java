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
@RequestMapping("/v1/board/business-case")
@Tag(name = "게시판 > 업무사례")
public class ApiBusinessCaseController {

    private final BoardRepository boardRepository;
    private final BoardService boardService;

    @GetMapping
    @Transactional
    @Operation(summary = "업무사례 조회", description = "업무사례를 조회합니다.")
    public ResponseDTO<Map<String, Object>> findAllBusiness(
            @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable,
            @RequestParam(required = false, name = "keyword") String keyword,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {
        Map<String, Object> resultBusiness = boardService.getBoardPagingData("business", CommonGroupType.BUSINESS_CASE, pageable, ApiBoardListResultDto::entityToDto, keyword, businessCategory);

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(resultBusiness)
                .build();
    }

    @GetMapping("/{id}")
    @Operation(summary = "업무사례 게시글 조회", description = "업무사례를 단건 게시글을 조회합니다.")
    @Transactional
    public ResponseDTO<Map<String, Object>> findOneBusiness(
            @PathVariable("id") Long id,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {
        Map<String, Object> result = boardService.findOnePrevAndNextGet("businessCase", id, CommonGroupType.BUSINESS_CASE, ApiBusinessResultDto::entityToDto, businessCategory);
        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }

    @GetMapping("/lawyer/{id}")
    @Transactional
    @Operation(summary = "업무사례 변호사별 게시글 조회", description = "변호사별로 게시글을 조회합니다.")
    public ResponseDTO<Map<String, Object>> findLawyerIdSearch(@PathVariable("id") Long id, @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        Map<String, Object> resultBusiness = new HashMap<>();

        Page<Board> findAll = boardRepository.findAllByTypeAndLawyersLawyerIdAndStatus(CommonGroupType.BUSINESS_CASE, id, pageable, UseStatus.ENABLED);

        resultBusiness.put("business", findAll.map(ApiBoardListResultDto::entityToDto));

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(resultBusiness)
                .build();
    }

    @GetMapping("/business/{id}")
    @Transactional
    @Operation(summary = "업무사례 업무분야별 게시글 조회", description = "업무분야별로 게시글을 조회합니다.")
    public ResponseDTO<Map<String, Object>> findBusinessIdSearch(@PathVariable("id") Long id, @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        Map<String, Object> resultBusiness = new HashMap<>();

        Page<Board> findAll = boardRepository.findByBusinessCategoryIdOrBusinessCategoryParentIdAndTypeAndStatus(id, CommonGroupType.BUSINESS_CASE, UseStatus.ENABLED, pageable);
        resultBusiness.put("business", findAll.map(ApiBoardListResultDto::emptyContentToDTO));

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(resultBusiness)
                .build();
    }
}
