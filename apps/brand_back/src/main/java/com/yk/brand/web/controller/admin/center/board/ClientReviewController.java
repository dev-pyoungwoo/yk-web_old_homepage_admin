package com.yk.brand.web.controller.admin.center.board;

import com.yk.brand.app.board.BoardService;
import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.app.lawyer.repository.LawyerRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.web.controller.admin.center.board.dto.BoardResultDto;
import com.yk.brand.web.controller.admin.center.board.dto.ClientReviewInsertDto;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/v1/board/client-review")
@RequiredArgsConstructor
@Transactional
@Tag(name = "센터 > 게시판")
public class ClientReviewController {
    private final LawyerRepository lawyerRepository;
    private final BoardRepository boardRepository;
    private final BoardService boardService;

    @GetMapping
    public ResponseDTO<Page<BoardResultDto>> getLawyerCase(Pageable pageable) {
        Page<Board> result = boardRepository.findAllByType(CommonGroupType.CLIENT_REVIEW, pageable);

        return ResponseDTO.<Page<BoardResultDto>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result.map(BoardResultDto::entityToDto))
                .build();
    }

    @GetMapping("/{id}")
    public ResponseDTO<BoardResultDto> findBydId(@PathVariable("id") Long id) {
        Board findBoard = boardService.findById(id);

        return ResponseDTO.<BoardResultDto>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(BoardResultDto.entityToDto(findBoard))
                .build();
    }

    @PostMapping
    public ResponseDTO<BoardResultDto> create(@Valid @RequestBody ClientReviewInsertDto clientReviewInsertDto) {

        Board newLawyer = boardService.create(clientReviewInsertDto.toEntity(), clientReviewInsertDto.getLawyers(), null, null);

        return ResponseDTO.<BoardResultDto>builder()
                .code(HttpStatus.CREATED.value())
                .message("Success")
                .data(BoardResultDto.entityToDto(newLawyer))
                .build();
    }

    @PutMapping("/{id}")
    public ResponseDTO<BoardResultDto> update(@PathVariable("id") Long id,
                                              @Valid @RequestBody ClientReviewInsertDto boardUpdateDto
    ) {
        Board updateLawyer = boardService.update(id, boardUpdateDto.toEntity(), boardUpdateDto.getLawyers() ,boardUpdateDto.getBusinessCategories() ,null ,null);

        return ResponseDTO.<BoardResultDto>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(BoardResultDto.entityToDto(updateLawyer))
                .build();
    }

    @DeleteMapping("/{id}")
    public ResponseDTO<String> delete(@PathVariable("id") Long id) {

        boardService.delete(id);

        return ResponseDTO.<String>builder()
                .code(HttpStatus.NO_CONTENT.value())
                .message("Success")
                .data("Success")
                .build();
    }
}
