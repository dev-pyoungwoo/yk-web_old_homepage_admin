package com.yk.brand.web.controller.api.board;

import com.yk.brand.app.board.BoardService;
import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.web.controller.api.board.dto.ApiBoardListResultDto;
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
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/board/class-action")
@Tag(name = "게시판 > 차액가맹금")
public class ApiClassActionController {

    private final BoardRepository boardRepository;
    private final BoardService boardService;

    @GetMapping
    @Transactional
    @Operation(summary = "차액가맹금 조회", description = "차액가맹금을 조회합니다.")
    public ResponseDTO<Map<String, Object>> findAllClassAction(
            @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable,
            @RequestParam(required = false, name = "keyword") String keyword,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {
        Map<String, Object> result = new HashMap<>();
        Page<Board> resultNotice = boardService.getClassActionPagingData("classAction", CommonGroupType.CLASS_ACTION, pageable, ApiBoardListResultDto::emptyContentToDTO, keyword, businessCategory);

        result.put("classAction", resultNotice.map(ApiBoardListResultDto::emptyContentToDTO));

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }

    @GetMapping("/{id}")
    @Transactional
    @Operation(summary = "차액가맹금 단건 조회", description = "게시글을 조회합니다.")
    public ResponseDTO<Map<String, Object>> findClassAction(
            @PathVariable("id") Long  id,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {
        Map<String, Object> result = boardService.findOnePrevAndNextGet("classAction", id,CommonGroupType.CLASS_ACTION, ApiBoardListResultDto::entityToDto, businessCategory);
        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }
}
