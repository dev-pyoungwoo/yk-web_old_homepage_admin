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
@RequestMapping("/v1/board/legalInfo")
@Tag(name = "게시판 > 법률 정보")
public class ApiLegalInfoController {

    private final BoardRepository boardRepository;
    private final String BASE_KEY = "legalInfo";
    private final BoardService boardService;

    @GetMapping
    @Operation(summary = "법률 정보 조회", description = "법률 정보를 조회합니다.")
    @Transactional
    public ResponseDTO<Map<String, Object>> findAllBusiness(
            @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable,
            @RequestParam(required = false, name = "keyword") String keyword,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {
        Map<String, Object> resultBusiness = new HashMap<>();

        Page<Board> findAll;
        if (keyword == null) {
            findAll = businessCategory != null && businessCategory > 0 ?
                    boardRepository.findAllLawyerByTypeAndStatusAndBusinessCategories(CommonGroupType.LEGAL_INFO, UseStatus.ENABLED, businessCategory, pageable)
                    : boardRepository.findAllLawyerByTypeAndStatus(CommonGroupType.LEGAL_INFO, UseStatus.ENABLED, pageable);
        }else {
            findAll = boardService.searchBoardsByTypeAndStatus(CommonGroupType.LEGAL_INFO, UseStatus.ENABLED, pageable, keyword, businessCategory);
        }

        resultBusiness.put(BASE_KEY, findAll.map(ApiBoardListResultDto::lawyerToDto));

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(resultBusiness)
                .build();
    }

    @GetMapping("/{id}")
    @Operation(summary = "법률 정보 게시글 조회", description = "법률 정보를 단건 게시글을 조회합니다.")
    @Transactional
    public ResponseDTO<Map<String, Object>> findOneBusiness(
            @PathVariable("id") Long id,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {
        Map<String, Object> result = boardService.findOnePrevAndNextGet(BASE_KEY, id, CommonGroupType.LEGAL_INFO, ApiBusinessResultDto::entityToDto, businessCategory);
        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }

}
