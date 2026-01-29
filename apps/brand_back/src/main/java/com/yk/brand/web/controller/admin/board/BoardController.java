package com.yk.brand.web.controller.admin.board;

import com.yk.brand.app.board.BoardService;
import com.yk.brand.app.board.MediaNewsService;
import com.yk.brand.app.board.businessCategory.BusinessCategoryBoardService;
import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.app.branch_information.repository.BranchInformationRepository;
import com.yk.brand.app.hash_tag.HashTagService;
import com.yk.brand.app.lawyer.repository.LawyerRepository;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.common.service.file.BusinessCaseFileService;
import com.yk.brand.common.service.file.FileResponseDTO;
import com.yk.brand.common.service.file.FileSaveDTO;
import com.yk.brand.common.service.file.FileService;
import com.yk.brand.entity.Board;
import com.yk.brand.entity.BranchInformation;
import com.yk.brand.entity.HashTag;
import com.yk.brand.entity.Lawyer;
import com.yk.brand.entity.mapping.BoardContent;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.web.controller.admin.board.dto.BoardContentDto;
import com.yk.brand.web.controller.admin.board.dto.BoardListResultDto;
import com.yk.brand.web.controller.admin.board.dto.BoardSaveDto;
import com.yk.brand.web.controller.admin.board.dto.search.BoardBusinessCondition;
import com.yk.brand.web.controller.admin.board.dto.search.BusinessResponseDto;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.Assert;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/board")
public class BoardController {

    private final BoardService boardService;
    private final MediaNewsService mediaNewsService;
    private final BoardRepository boardRepository;
    private final CommonCodeRepository commonCodeRepository;
    private final BusinessCategoryBoardService businessCategoryBoardService;
    private final FileService fileService;
    private final LawyerRepository lawyerRepository;
    private final BranchInformationRepository branchInformationRepository;
    private final HashTagService hashTagService;
    private final BusinessCaseFileService businessCaseFileService;

    @GetMapping
    @Transactional
    @Operation(summary = "게시판 조회", description = "게시판을 조회합니다.")
    public ResponseDTO<Page<BoardListResultDto>> searchBoard(
            @ModelAttribute BoardBusinessCondition condition,
            Pageable pageable
    ){

        Page<BoardListResultDto> pageResultData = boardRepository.findAllByTypeAsDto(condition.getType(), pageable, condition);

        long totalElements = pageResultData.getTotalElements();

        long startIndex = pageable.getOffset();

        AtomicInteger index = new AtomicInteger(0);
        pageResultData.getContent().forEach(result -> {
            result.setNo((int) (totalElements - startIndex - index.getAndIncrement()));
        });

        return ResponseDTO.<Page<BoardListResultDto>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(pageResultData)
                .build();
    }

    @Transactional
    @GetMapping("/{id}")
    @Operation(summary = "게시판 단건 조회", description = "게시판 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "게시판 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BusinessResponseDto> findBoard(@PathVariable("id") Long id){
        Board findBusiness = boardService.findById(id);

        BusinessResponseDto result = BusinessResponseDto.entityToDto(findBusiness);

        // 파일 호출
        if (findBusiness.getThumbnail() != null) {
            List<FileResponseDTO> files = fileService.selectFileList(findBusiness.getThumbnail().getId());
            result.setThumbnail(files.getFirst());
        }

        return ResponseDTO.<BusinessResponseDto>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    @Transactional
    @PatchMapping("/{id}")
    @Operation(summary = "게시판 게시글 수정", description = "게시판을 수정합니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "게시글 수정 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BoardListResultDto> updateBoard(
            @PathVariable("id") Long id,
            @Valid @RequestPart(value = "boardSaveDto", required = false) BoardSaveDto boardSaveDto,
            @RequestPart(value = "judgmentImage", required = false) MultipartFile judgmentImage,
            @RequestPart(value = "thumbnail", required = false) MultipartFile thumbnail
    ) {
        // 업무분야 seq
        // 저장 객체
        Board saveDto = boardSaveDto.toEntity();

        if (boardSaveDto.subType != null) {
            commonCodeRepository.findById(boardSaveDto.subType).ifPresent(saveDto::setSubType);
        }

        /* 1. 업무분야 validation */
        if ( boardSaveDto.getBusinessCategoryId() != null && boardSaveDto.getBusinessCategoryId() > 0) {
            Long businessCategoryId = boardSaveDto.getBusinessCategoryId();
            CommonCode businessCategory = boardService.isValidBusinessCategorySeq(businessCategoryId);
            saveDto.setBusinessCategory(businessCategory);

            // 업무분야 게시판 등록일 때 COMMON CODE description UPDATE
            if (boardSaveDto.getType() == CommonGroupType.BUSINESS_CATEGORY)
                businessCategory.updateDescription(boardSaveDto.getDescription());
        }

        /* 썸네일 업로드  */
        Optional.ofNullable(thumbnail).ifPresent(file -> {
            FileSaveDTO uploadedFile = FileSaveDTO.builder().file(file).build();
            saveDto.setThumbnail(fileService.upload(uploadedFile));
        });

        /* 2. 게시글 저장 */
        Set<BoardContent> boardContents = Optional.ofNullable(boardSaveDto.getBoardContents())
                .orElseGet(Collections::emptySet) // null 안전
                .stream()
                .map(BoardContentDto::toEntity)
                .collect(Collectors.toCollection(LinkedHashSet::new));

        /* 이미지 업로드 */
        Optional.ofNullable(judgmentImage).ifPresent(file -> {
            // 이미지 저장
            String imagePath = businessCategoryBoardService.uploadBusinessFieldImage(file);

            String key = "CASE_RESULT_SECTION_IMAGE_URL";

            // 기존에 같은 key 있으면 제거
            boardContents.removeIf(content -> key.equals(content.getKey()));

            // DTO 생성
            BoardContent image = BoardContent.builder()
                    .key(key)
                    .value(imagePath)
                    .build();

            // CONTENT 데이터 추가 ( 판결문 이미지 )
            boardContents.add(image);
        });

        /* 언론보도 : PUBLISHED_DATE 데이터 -> publishedAt 으로 등록 */
        LocalDateTime published_date = mediaNewsService.extractPublishedDateAsCreatedAt(boardContents);
        if  (published_date != null) {
            saveDto.setPublishedAt(published_date);
        }

        Board updatedBoard = boardService.update(
                id,
                saveDto,
                boardSaveDto.getLawyerIds(),
                boardSaveDto.getBusinessCategoryIds(),
                boardContents,
                boardSaveDto.getHashTags()
        );

        return ResponseDTO.<BoardListResultDto>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(BoardListResultDto.entityToDto(updatedBoard))
                .build();
    }

    @Transactional
    @PostMapping
    @Operation(summary = "게시판 게시글 등록", description = "게시글을 등록합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "게시글 등록 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<BoardListResultDto> createBoard(
            @Valid @RequestPart(value = "boardSaveDto", required = false) BoardSaveDto boardSaveDto,
            @RequestPart(value = "judgmentImage", required = false) MultipartFile judgmentImage,
            @RequestPart(value = "thumbnail", required = false) MultipartFile thumbnail
    ){
        // 업무분야 seq
        // 저장할 데이터
        Board saveDto = boardSaveDto.toEntity();

        if (boardSaveDto.subType != null) {
            commonCodeRepository.findById(boardSaveDto.subType).ifPresent(saveDto::setSubType);
        }

        /* 1. 업무분야 validation */
        if ( boardSaveDto.getBusinessCategoryId() != null && boardSaveDto.getBusinessCategoryId() > 0) {
            Long businessCategoryId = boardSaveDto.getBusinessCategoryId();
            CommonCode businessCategory = boardService.isValidBusinessCategorySeq(businessCategoryId);
            saveDto.setBusinessCategory(businessCategory);

            // 업무분야 게시판 등록일 때 COMMON CODE description UPDATE
            if (boardSaveDto.getType() == CommonGroupType.BUSINESS_CATEGORY)
                businessCategory.updateDescription(boardSaveDto.getDescription());
        }

        Set<BoardContent> boardContents = Optional.ofNullable(boardSaveDto.getBoardContents())
                .orElseGet(Collections::emptySet) // null 안전
                .stream()
                .map(BoardContentDto::toEntity)
                .collect(Collectors.toCollection(LinkedHashSet::new));

        /* 썸네일 업로드  */
        Optional.ofNullable(thumbnail).ifPresent(file -> {
            FileSaveDTO uploadedFile = FileSaveDTO.builder().file(file).build();
            saveDto.setThumbnail(fileService.upload(uploadedFile));
        });

        /* 2. 이미지 업로드 */
        Optional.ofNullable(judgmentImage).ifPresent(file -> {
            // 이미지 저장
            String imagePath = businessCategoryBoardService.uploadBusinessFieldImage(file);

            String key = "CASE_RESULT_SECTION_IMAGE_URL";

            // 기존에 같은 key 있으면 제거
            boardContents.removeIf(content -> key.equals(content.getKey()));

            // DTO 생성
            BoardContent image = BoardContent.builder()
                    .key(key)
                    .value(imagePath)
                    .build();

            // CONTENT 데이터 추가 ( 판결문 이미지 )
            boardContents.add(image);
            saveDto.setContents(boardContents);
        });

        /* 언론보도 : PUBLISHED_DATE 데이터 -> publishedAt 으로 등록 */
        LocalDateTime published_date = mediaNewsService.extractPublishedDateAsCreatedAt(boardContents);
        if  (published_date != null) {
            saveDto.setPublishedAt(published_date);
        }

        /* 3. 게시글 저장 */
        // 업무분야는 담당 변호사 미지정 -> 대신 연관 변호사 노출

        Board createBoard = boardService.create(
                saveDto,
                boardSaveDto.getLawyerIds(),
                boardSaveDto.getBusinessCategoryIds(),
                boardSaveDto.getHashTags()
        );

        return ResponseDTO.<BoardListResultDto>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(BoardListResultDto.entityToDto(createBoard))
                .build();
    }

    /**
     * 게시글 일괄 삭제
     * @param boardIds  id 값을 리스트로 받음
     */
    @DeleteMapping
    @Operation(summary = "게시글 일괄 삭제", description = "게시글을 일괄 삭제합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "팝업 삭제 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<String> bulkDeleteBoard(
            @RequestBody List<Long> boardIds
    ) {

        boardService.deleteBoardList(boardIds);

        return ResponseDTO.<String>builder()
                .code(HttpStatus.NO_CONTENT.value()) // 204
                .message("Success")
                .data("게시글이 삭제되었습니다.")
                .build();
    }

    @Transactional
    @PostMapping("/bulk_upload")
    @Operation(summary = "게시판 게시글 일괄 등록[의뢰인 후기, 업무사례]", description = "게시글을 일괄 등록합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "게시글 등록 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<List<BoardListResultDto>> bulkCreateBoard(
            @Valid @RequestPart(value = "data", required = false) List<BoardSaveDto> requestBoardList,
            @RequestPart(value = "zip", required = false) MultipartFile zip
    ) throws IOException {
        // 1. 일괄 업로드 객체 생성
        List<Board> bulkUploadData = new LinkedList<>();

        /* 조회가 필요한 데이터 목록 */
        // 1. 업무분야 id list
        List<Long> primaryCategoryIds = requestBoardList.stream()
                .map(BoardSaveDto::getBusinessCategoryId)
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        // 2. 연관 업무분야
        List<Long> secondaryCategoryIds = requestBoardList.stream()
                .map(BoardSaveDto::getBusinessCategoryIds)
                .filter(Objects::nonNull)
                .flatMap(List::stream)
                .distinct()
                .toList();

        // 3. 변호사
        List<Long> lawyerIds = requestBoardList.stream()
                .map(BoardSaveDto::getLawyerIds)
                .filter(Objects::nonNull)
                .flatMap(List::stream)
                .distinct()
                .toList();

        // 4. 해시태그
        List<String> keywords = requestBoardList.stream()
                .map(BoardSaveDto::getHashTags)
                .filter(Objects::nonNull)
                .flatMap(List::stream)
                .distinct()
                .toList();

        /* 데이터 미리 일괄 조회 */
        // 1. 2차 업무분야 일괄 조회
        List<Long> allCategoryIds = Stream.concat(
                        primaryCategoryIds.stream(),
                        secondaryCategoryIds.stream()
                )
                .distinct()
                .toList();
        Map<Long, CommonCode> businessCategoryList = commonCodeRepository.findByGroupCodeAndIdIn("BUSINESS_CATEGORY_2",allCategoryIds).stream()
                .collect(Collectors.toMap(CommonCode::getId, Function.identity()));

        // 2. 변호사 일괄 조회
        Map<Long, Lawyer> searchLawyerIds = lawyerRepository.findByIdIn(lawyerIds).stream()
                .collect(Collectors.toMap(Lawyer::getId, Function.identity()));

        // 3. 분사무소 정보 일괄 조회
        Map<Long, BranchInformation> searchBranchIds = branchInformationRepository.findAll().stream()
                .collect(Collectors.toMap(BranchInformation::getId, Function.identity()));

        Map<String, HashTag> hashTags = hashTagService.addHashTags(keywords).stream()
                .collect(Collectors.toMap(HashTag::getKeyword, Function.identity()));

        /* 판결문 이미지 일괄 업로드 */
        Map<String, String> engIdMappingData = new HashMap<>();

        if(zip != null && zip.getOriginalFilename().endsWith(".zip") ) {
            engIdMappingData = businessCaseFileService.extractAndUploadZip(zip);
        }

        // 데이터 가공
        for (BoardSaveDto saveDto : requestBoardList) {
            // 저장할 데이터
            Board saveData = saveDto.toEntity();

            /* 판결문 이미지 */
            if (StringUtils.hasText(saveDto.getEngId()) && engIdMappingData.containsKey(saveDto.getEngId()) ) {
                saveData.getContents().removeIf(content -> "CASE_RESULT_SECTION_IMAGE_URL".equals(content.getKey()));
                String imagePath = engIdMappingData.get(saveDto.getEngId());
                String key = "CASE_RESULT_SECTION_IMAGE_URL";
                BoardContent image = BoardContent.builder()
                        .key(key)
                        .value(imagePath)
                        .build();
                saveData.addContent(image);
            } else {
                saveData.getContents().removeIf(content -> "CASE_RESULT_SECTION_IMAGE_URL".equals(content.getKey()));
            }

            /* 1. 업무분야 */
            if ( saveDto.getBusinessCategoryId() != null ) {
                Long businessCategoryId = saveDto.getBusinessCategoryId();
                CommonCode businessCategory = businessCategoryList.get(businessCategoryId);
                saveData.setBusinessCategory(businessCategory);
            }

            /* 2. 연관 업무분야 */
            if ( saveDto.getBusinessCategoryIds() != null ) {
                List<Long> ids = saveDto.getBusinessCategoryIds();
                List<CommonCode> businessCategories = new ArrayList<>(ids.size());

                for (Long id : ids) { // 입력 순서 유지
                    CommonCode code = businessCategoryList.get(id);
                    Assert.notNull(code, "등록되지 않은 업무분야가 존재합니다. (id=" + id + ")");
                    businessCategories.add(code);
                }
                // 연관 업무분야 정보 등록
                businessCategories.forEach(saveData::addBusinessCategory);
            }

            /* 3. 연관 변호사 */
            if ( saveDto.getLawyerIds() != null ) {
                List<Long> ids = saveDto.getLawyerIds();
                // 데이터 순서 보장
                List<Lawyer> lawyers = ids.stream().map(searchLawyerIds::get).toList();

                // 연관 변호사 등록
                lawyers.forEach(saveData::addLawyer);
            }

            /* 4. 분사무소 정보 */
            if ( saveDto.getBranchInformation() != null ) {
                Long id = saveDto.getBranchInformation();
                BranchInformation branch = searchBranchIds.get(id);

                // 분사무소 정보 등록
                saveData.setBranchInformation(branch);
            }

            /* 5. 해시태그 정보 */
            if ( saveDto.getHashTags() != null && !saveDto.getHashTags().isEmpty()) {
                List<String> hashTagKeywords = saveDto.getHashTags().stream().filter(StringUtils::hasText).toList();
                List<HashTag> hashTagList = hashTagKeywords.stream().map(hashTags::get).toList();

                // 해시태그 정보 등록
                saveData.setHashTags(hashTagList);
            }

            // 일괄 등록할 데이터에 추가
            bulkUploadData.add(saveData);
        }

        List<BoardListResultDto> savedBoards = boardRepository.saveAll(bulkUploadData).stream()
                .map(BoardListResultDto::entityToDto).toList();

        return ResponseDTO.<List<BoardListResultDto>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(savedBoards)
                .build();
    }

}
