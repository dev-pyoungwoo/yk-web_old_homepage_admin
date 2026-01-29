package com.yk.brand.web.controller.admin.board;

import com.yk.brand.app.board.BoardService;
import com.yk.brand.app.board.businessCategory.BusinessCategoryBoardService;
import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.app.business_process.repository.BusinessProcessRepository;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.common.repository.HashTagMappingRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.entity.mapping.BoardContent;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.web.controller.admin.board.dto.BoardBusinessCaseResultDto;
import com.yk.brand.web.controller.admin.board.dto.BoardListResultDto;
import com.yk.brand.web.controller.admin.board.dto.search.BoardBusinessCondition;
import com.yk.brand.web.controller.admin.board.dto.search.BusinessResponseDto;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.persistence.EntityExistsException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Optional;
import java.util.Set;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/board/businessCase")
@Tag(name = "게시판 > 업무사례")
public class BoardBusinessCaseController {

    private final BoardService boardService;
    private final BoardRepository boardRepository;
    private final CommonCodeRepository commonCodeRepository;
    private final HashTagMappingRepository hashTagMappingRepository;
    private final BusinessProcessRepository businessProcessRepository;
    private final BusinessCategoryBoardService businessCategoryBoardService;

    @GetMapping
    @Transactional
    public ResponseDTO<Page<BoardListResultDto>> getBoardBusinessCase(
            @ModelAttribute BoardBusinessCondition condition,
            Pageable pageable
    ) {

        Page<BoardListResultDto> pageResultData = boardRepository.findAllByTypeAsDto(CommonGroupType.BUSINESS_CASE, pageable, condition);

        return ResponseDTO.<Page<BoardListResultDto>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(pageResultData)
                .build();
    }

    @Transactional
    @GetMapping("/{id}")
    @Operation(summary = "업무사례 단건 조회", description = "업무사례를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "업무사례 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BoardBusinessCaseResultDto> findBoardBusinessCase(@PathVariable("id") Long id) {
        Board findBusiness = boardService.findById(id);

        BoardBusinessCaseResultDto result = BoardBusinessCaseResultDto.builder()
                .content(BusinessResponseDto.entityToDto(findBusiness))
                .build();

        return ResponseDTO.<BoardBusinessCaseResultDto>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    @Transactional
    @PatchMapping("/{id}")
    @Operation(summary = "업무사례 게시글 수정", description = "게시글을 수정합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "게시글 등록 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BoardBusinessCaseResultDto> updateBoardBusiness(
            @PathVariable("id") Long id,
            @RequestPart(value = "uploadFile", required = false) MultipartFile uploadFile
    ) {
        Board board = boardRepository.findById(id)
                .orElseThrow(EntityExistsException::new);

        // 기존 콘텐츠 호출
        Set<BoardContent> contents = board.getContents();

        /* 이미지 업로드 */
        Optional.ofNullable(uploadFile).ifPresent(file -> {
            // 이미지 저장
            String imagePath = businessCategoryBoardService.uploadBusinessFieldImage(file);

            String key = "CASE_RESULT_SECTION_IMAGE_URL";

            // 기존에 같은 key 있으면 제거
            contents.removeIf(content -> key.equals(content.getKey()));

            // DTO 생성
            BoardContent image = BoardContent.builder()
                    .board(board)
                    .key(key)
                    .value(imagePath)
                    .build();

            // CONTENT 데이터 추가 ( 이미지 )
            board.getContents().add(image);
        });

        /* 이미지 포함한 콘텐츠 업데이트 */
        boardRepository.save(board);

        // 코드 일괄 조회
        commonCodeRepository.findFetchByIdIn(
                board.getBusinessCategories().stream()
                        .map(mapping -> mapping.getBusinessCategory().getId())
                        .toList()
        );

        BoardBusinessCaseResultDto result = BoardBusinessCaseResultDto.builder()
                .content(BusinessResponseDto.entityToDto(board))
                .build();

        return ResponseDTO.<BoardBusinessCaseResultDto>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

}
