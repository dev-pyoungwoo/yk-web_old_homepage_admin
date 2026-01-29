package com.yk.brand.web.controller.api.board;

import com.yk.brand.app.board.BoardService;
import com.yk.brand.app.board.MediaNewsService;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.web.controller.api.board.dto.ApiBoardListResultDto;
import com.yk.brand.web.controller.api.board.dto.ApiBusinessResultDto;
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
@RequestMapping("/v1/board/media-news")
@Tag(name = "게시판 > 언론보도")
public class ApiMediaNewsController {

    private final BoardService boardService;
    private final MediaNewsService mediaNewsService;
    private final String RESULT_KEY = "mediaNews";

    @GetMapping
    @Transactional
    @Operation(summary = "언론보도 조회", description = "언론보도를 조회합니다.")
    public ResponseDTO<Map<String, Object>> findAllMediaNews(
            @PageableDefault(sort = {"publishedAt", "id"}, direction = Sort.Direction.DESC) Pageable pageable,
            @RequestParam(required = false,name = "subTypeId") Long subTypeId,
            @RequestParam(required = false,name = "keyword") String keyword,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {

        Map<String, Object> result = boardService.getBoardPagingData(RESULT_KEY, CommonGroupType.MEDIA_NEWS, subTypeId, pageable, ApiBoardListResultDto::subTypeToDto, keyword, businessCategory);

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }

    @GetMapping("/{id}")
    @Operation(summary = "언론보도 게시글 조회", description = "언론보도를 단건 조회합니다.")
    @Transactional
    public ResponseDTO<Map<String, Object>> findOneMediaNews(@PathVariable("id") Long id) {
        Map<String, Object> result = mediaNewsService.findOnePrevAndNextGet(RESULT_KEY, id, CommonGroupType.MEDIA_NEWS, ApiBusinessResultDto::entityToDto);
        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }

}
