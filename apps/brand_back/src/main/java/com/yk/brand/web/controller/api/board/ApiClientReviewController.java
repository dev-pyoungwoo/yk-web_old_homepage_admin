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
@RequestMapping("/v1/board/client-review")
@Tag(name = "게시판 > 의뢰인 후기")
public class ApiClientReviewController {

    private final BoardRepository boardRepository;
    private final String BASE_KEY = "reviews";
    private final BoardService boardService;

    @GetMapping
    @Operation(summary = "의뢰인 후기 조회", description = "의뢰인 후기를 조회합니다.")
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
                    boardRepository.findAllLawyerByTypeAndStatusAndBusinessCategories(CommonGroupType.CLIENT_REVIEW, UseStatus.ENABLED, businessCategory, pageable)
                    : boardRepository.findAllLawyerByTypeAndStatus(CommonGroupType.CLIENT_REVIEW, UseStatus.ENABLED, pageable);
        }else {
            findAll = boardService.searchBoardsByTypeAndStatus(CommonGroupType.CLIENT_REVIEW, UseStatus.ENABLED, pageable, keyword, businessCategory);
        }

        resultBusiness.put(BASE_KEY, findAll.map(ApiBoardListResultDto::lawyerToDto));

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(resultBusiness)
                .build();
    }

    @GetMapping("/branch/{id}")
    @Operation(summary = "의뢰인 후기 게시글 조회(분사무소별)", description = "의뢰인 후기를 조회합니다.")
    @Transactional
    public ResponseDTO<Map<String, Object>> findOneBusinessByBranchId(
            @PathVariable("id") Long id,
            @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        Map<String, Object> resultBusiness = new HashMap<>();

        Page<Board> findAll = boardRepository.findAllByTypeAndStatusAndBranchInformationId(CommonGroupType.CLIENT_REVIEW, UseStatus.ENABLED, pageable, id);
        resultBusiness.put(BASE_KEY, findAll.map(ApiBoardListResultDto::lawyerToDto));

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(resultBusiness)
                .build();
    }

    @GetMapping("/{id}")
    @Operation(summary = "의뢰인 후기 게시글 조회", description = "의뢰인 후기를 단건 게시글을 조회합니다.")
    @Transactional
    public ResponseDTO<Map<String, Object>> findOneBusiness(
            @PathVariable("id") Long id,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {
        Map<String, Object> result = boardService.findOnePrevAndNextGet(BASE_KEY, id, CommonGroupType.CLIENT_REVIEW, ApiBusinessResultDto::entityToDto, businessCategory);
        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }

    @GetMapping("/lawyer/{id}")
    @Transactional
    @Operation(summary = "의뢰인 후기 변호사별 게시글 조회", description = "변호사별로 게시글을 조회합니다.")
    public ResponseDTO<Map<String, Object>> findLawyerIdSearch(@PathVariable("id") Long id, @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        Map<String, Object> resultBusiness = new HashMap<>();

        Page<Board> findAll = boardRepository.findAllByTypeAndLawyersLawyerIdAndStatus(CommonGroupType.CLIENT_REVIEW, id, pageable, UseStatus.ENABLED);

        resultBusiness.put(BASE_KEY, findAll.map(ApiBoardListResultDto::entityToDto));

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(resultBusiness)
                .build();
    }

    @GetMapping("/business/{id}")
    @Transactional
    @Operation(summary = "의뢰인 후기 업무분야별 게시글 조회", description = "업무분야별로 게시글을 조회합니다.")
    public ResponseDTO<Map<String, Object>> findBusinessIdSearch(@PathVariable("id") Long id, @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        Map<String, Object> resultBusiness = new HashMap<>();

        Page<Board> findAll = boardRepository.findByBusinessCategoryIdOrBusinessCategoryParentIdAndTypeAndStatus(id, CommonGroupType.CLIENT_REVIEW, UseStatus.ENABLED, pageable);
        resultBusiness.put(BASE_KEY, findAll.map(ApiBoardListResultDto::emptyContentToDTO));

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(resultBusiness)
                .build();
    }


}
