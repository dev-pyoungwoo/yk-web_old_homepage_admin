package com.yk.brand.web.controller.admin.board;

import com.yk.brand.app.board.BoardService;
import com.yk.brand.app.board.businessCategory.BusinessCategoryBoardService;
import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.app.business_process.repository.BusinessProcessRepository;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.common.repository.HashTagMappingRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.entity.BusinessProcess;
import com.yk.brand.entity.mapping.BoardContent;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.web.controller.admin.board.dto.BoardBusinessResultDto;
import com.yk.brand.web.controller.admin.board.dto.BoardContentDto;
import com.yk.brand.web.controller.admin.board.dto.BoardListResultDto;
import com.yk.brand.web.controller.admin.board.dto.BoardSaveDto;
import com.yk.brand.web.controller.admin.board.dto.businessCategory.ProcessContentDTO;
import com.yk.brand.web.controller.admin.board.dto.search.BoardBusinessCondition;
import com.yk.brand.web.controller.admin.board.dto.search.BusinessResponseDto;
import com.yk.brand.web.controller.admin.common.dto.CommonCodeResponseDTO;
import com.yk.brand.web.controller.api.board.dto.ApiBusinessProcessResultDto;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/board/business")
@Tag(name = "게시판 > 업무분야")
public class BoardBusinessController {

    private final BoardService boardService;
    private final BoardRepository boardRepository;
    private final CommonCodeRepository commonCodeRepository;
    private final HashTagMappingRepository hashTagMappingRepository;
    private final BusinessProcessRepository businessProcessRepository;
    private final BusinessCategoryBoardService businessCategoryBoardService;

    @GetMapping
    @Transactional
    public ResponseDTO<Page<BoardListResultDto>> getBoardBusiness(
            @ModelAttribute BoardBusinessCondition condition,
            Pageable pageable
    ){

        Page<BoardListResultDto> pageResultData = boardRepository.findAllByTypeAsDto(CommonGroupType.BUSINESS_CATEGORY, pageable, condition);

        return ResponseDTO.<Page<BoardListResultDto>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(pageResultData)
                .build();
    }

    @Transactional
    @GetMapping("/empty-code")
    public ResponseDTO<List<CommonCodeResponseDTO>> getEmptyBusinessCodes(){
        Map<CommonCode, List<CommonCode>> result = commonCodeRepository.findUnusedBusinessCategories().stream()
                .collect(Collectors.groupingBy(CommonCode::getParent));

        List<CommonCodeResponseDTO> results = new ArrayList<>();

        result.forEach((parent, children) -> {
            CommonCodeResponseDTO depth1 = CommonCodeResponseDTO.entityToTargetDto(parent);
            List<CommonCodeResponseDTO> depth2 = children.stream().map(CommonCodeResponseDTO::entityToTargetDto).toList();
            depth1.setChildren(depth2);
            results.add(depth1);
        });
        
        return ResponseDTO.<List<CommonCodeResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(results)
                .build();
    }

    @Transactional
    @PatchMapping("/{id}")
    @Operation(summary = "업무분야 게시글 수정", description = "게시글을 수정합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "게시글 등록 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BoardListResultDto> updateBoardBusiness(
            @PathVariable("id") Long id,
            @Valid @RequestPart(value = "boardBusinessSaveDto", required = false) BoardSaveDto boardBusinessSaveDto,
            @RequestPart(value = "uploadFile", required = false) MultipartFile uploadFile
    ){
        // 업무분야 seq
        Long businessCategoryId = boardBusinessSaveDto.getBusinessCategoryId();

        /* 1. 업무분야 validation */
        CommonCode businessCategory = boardService.isValidBusinessCategorySeq(businessCategoryId);
        businessCategory.updateDescription(boardBusinessSaveDto.getDescription());

        /* 2. 이미지 업로드 */
        Optional.ofNullable(uploadFile).ifPresent(file -> {
            // 이미지 저장
            String imagePath = businessCategoryBoardService.uploadBusinessFieldImage(file);

            // DTO 생성
            BoardContentDto conceptImageDto = BoardContentDto.builder()
                    .key("CONCEPT_IMG")
                    .content(imagePath)
                    .build();

            // CONTENT 데이터 추가 ( 이미지 )
            Set<BoardContentDto> contents = Optional.ofNullable(boardBusinessSaveDto.getBoardContents())
                    .orElseGet(HashSet::new);
            contents.add(conceptImageDto);
            boardBusinessSaveDto.setBoardContents(contents);
        });

        /* 3. 업무 프로세스  수정 :: DELETE - INSERT */
        // 기존 데이터 삭제
        List<BusinessProcess> prevProcesses = businessProcessRepository.findAllByBusinessId(businessCategoryId);
        businessProcessRepository.deleteAll(prevProcesses);

        // 신규 등록
        List<ProcessContentDTO> processes = boardBusinessSaveDto.getProcess();
        List<BusinessProcess> processEntities = Optional.ofNullable(processes)
                .orElse(Collections.emptyList())
                .stream()
                .map(process -> process.toEntity(businessCategoryId))
                .toList();

        businessCategoryBoardService.saveBusinessProcess(processEntities);

        /* 4. 게시글 저장 */
        // 업무분야는 담당 변호사 미지정 -> 대신 연관 변호사 노출
        List<Long> emptyLawyer = new LinkedList<>();
        Board saveDto = boardBusinessSaveDto.toEntity();
        saveDto.setBusinessCategory(businessCategory);
        Set<BoardContent> boardContentsList = boardBusinessSaveDto.getBoardContents()
                .stream()
                .map(BoardContentDto::toEntity)
                .collect(Collectors.toSet());
        Board updatedBoard = boardService.update(
                id,
                saveDto,
                emptyLawyer,
                boardBusinessSaveDto.getBusinessCategoryIds(),
                boardContentsList,
                boardBusinessSaveDto.getHashTags()
        );

        return ResponseDTO.<BoardListResultDto>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(BoardListResultDto.entityToDto(updatedBoard))
                .build();
    }

    @Transactional
    @PostMapping
    @Operation(summary = "업무분야 게시글 등록", description = "게시글을 등록합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "게시글 등록 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BoardListResultDto> createBoardBusiness(
            @Valid @RequestPart(value = "boardBusinessSaveDto", required = false) BoardSaveDto boardBusinessSaveDto,
            @RequestPart(value = "uploadFile", required = false) MultipartFile uploadFile
    ){
        // 업무분야 seq
        Long businessCategoryId = boardBusinessSaveDto.getBusinessCategoryId();

        /* 1. 업무분야 validation */
        CommonCode businessCategory = businessCategoryBoardService.validateBusinessField(businessCategoryId);
        businessCategory.updateDescription(boardBusinessSaveDto.getDescription());

        /* 2. 이미지 업로드 */
        Optional.ofNullable(uploadFile).ifPresent(file -> {
            // 이미지 저장
            String imagePath = businessCategoryBoardService.uploadBusinessFieldImage(file);

            // DTO 생성
            BoardContentDto conceptImageDto = BoardContentDto.builder()
                    .key("CONCEPT_IMG")
                    .content(imagePath)
                    .build();

            // CONTENT 데이터 추가 ( 이미지 )
            Set<BoardContentDto> contents = Optional.ofNullable(boardBusinessSaveDto.getBoardContents())
                    .orElseGet(HashSet::new);
            contents.add(conceptImageDto);
            boardBusinessSaveDto.setBoardContents(contents);
        });

        /* 3. 업무 프로세스  저장 */
        List<ProcessContentDTO> processes = boardBusinessSaveDto.getProcess();
        List<BusinessProcess> processEntities = Optional.ofNullable(processes)
                .orElse(Collections.emptyList())
                .stream()
                .map(process -> process.toEntity(businessCategoryId))
                .toList();

        businessCategoryBoardService.saveBusinessProcess(processEntities);

        /* 4. 게시글 저장 */
        // 업무분야는 담당 변호사 미지정 -> 대신 연관 변호사 노출
        List<Long> emptyLawyer = new LinkedList<>();
        Board saveDto = boardBusinessSaveDto.toEntity();
        saveDto.setBusinessCategory(businessCategory);
        Board createBoard = boardService.create(
                saveDto,
                emptyLawyer,
                boardBusinessSaveDto.getBusinessCategoryIds(),
                boardBusinessSaveDto.getHashTags()
        );

        return ResponseDTO.<BoardListResultDto>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(BoardListResultDto.entityToDto(createBoard))
                .build();
    }

    @Transactional
    @GetMapping("/{id}")
    @Operation(summary = "업무분야 단건 조회", description = "업무분야를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "업무분야 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BoardBusinessResultDto> findBoardBusiness(@PathVariable("id") Long id){
        Board findBusiness = boardService.findById(id);

        // 코드 일괄 조회
        commonCodeRepository.findFetchByIdIn(
                findBusiness.getBusinessCategories().stream()
                        .map(mapping -> mapping.getBusinessCategory().getId())
                        .toList()
        );

        // hashTag 조회
        hashTagMappingRepository.findTagsByBoardId(findBusiness.getId());

        // 업무 프로세스
        Map<String, List<ApiBusinessProcessResultDto>> resultBusinessProcess = businessProcessRepository.findByBusinessIdOrderById(findBusiness.getBusinessCategory().getId())
                .stream()
                .map(ApiBusinessProcessResultDto::entityToDto)
                .collect(Collectors.groupingBy((dto) -> dto.getType().toString().toLowerCase()));

        BoardBusinessResultDto result = BoardBusinessResultDto.builder()
                .content(BusinessResponseDto.entityToDto(findBusiness))
                .process(resultBusinessProcess)
                .build();

        return ResponseDTO.<BoardBusinessResultDto>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }
}
