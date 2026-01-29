package com.yk.brand.web.controller.api.board;

import com.yk.brand.app.board.BoardService;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.web.controller.api.board.dto.ApiBoardListResultDto;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/board/notice")
@Tag(name = "게시판 > 공지사항")
public class ApiNoticeController {

    private final BoardService boardService;

    @GetMapping
    @Transactional
    @Operation(summary = "공지사항 조회", description = "공지사항을 조회합니다.")
    public ResponseDTO<Map<String, Object>> findAllNotice(
           @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable,
           @RequestParam(required = false, name = "keyword") String keyword,
           @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {
        Map<String, Object> resultNotice = boardService.getBoardPagingData("notice", CommonGroupType.NOTICE, pageable, ApiBoardListResultDto::emptyContentToDTO, keyword, businessCategory);

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(resultNotice)
                .build();
    }

    @GetMapping("/{id}")
    @Operation(summary = "공지사항 게시글 조회", description = "공지사항을 단건 게시글을 조회합니다.")
    @Transactional
    public ResponseDTO<Map<String, Object>> findOneNotice(
            @PathVariable("id") Long id,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {
        Map<String, Object> result = boardService.findOnePrevAndNextGet("notice", id, CommonGroupType.NOTICE, ApiBoardListResultDto::entityToDto, businessCategory);
        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }
}
