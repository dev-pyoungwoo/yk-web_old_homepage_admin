package com.yk.brand.web.controller.api.board;

import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.app.business_process.repository.BusinessProcessRepository;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.common.repository.HashTagMappingRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.web.controller.api.board.dto.ApiBoardListResultDto;
import com.yk.brand.web.controller.api.board.dto.ApiBusinessProcessResultDto;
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
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/board/business")
@Tag(name = "게시판 > 업무분야")
public class ApiBusinessController {

    private final BoardRepository boardRepository;
    private final BusinessProcessRepository businessProcessRepository;
    private final CommonCodeRepository commonCodeRepository;
    private final HashTagMappingRepository hashTagMappingRepository;

    @Transactional
    @GetMapping
    @Operation(summary = "업무분야 조회", description = "업무분야을 조회합니다.")
    public ResponseDTO<Map<String, Object>> findAllBusiness(@PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        Map<String, Object> resultBusiness = new HashMap<>();

        Page<Board> findAll = boardRepository.findAllByTypeAndStatus(CommonGroupType.BUSINESS_CATEGORY, UseStatus.ENABLED, pageable);
        resultBusiness.put("business", findAll.map(ApiBoardListResultDto::emptyContentToDTO));

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(resultBusiness)
                .build();
    }

    @GetMapping("/{businessCategoryId}")
    @Operation(summary = "업무분야 게시글 조회", description = "업무분야을 단건 게시글을 조회합니다.")
    @Transactional
    public ResponseDTO<Map<String, Object>> findOneBusiness(@PathVariable("businessCategoryId") Long businessCategoryId) {
        Map<String, Object> result = new HashMap<>();

        Board findBusiness = boardRepository.findFirstByBusinessCategoryIdAndTypeAndStatus(businessCategoryId, CommonGroupType.BUSINESS_CATEGORY, UseStatus.ENABLED)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 게시글입니다."));

        // 코드 일괄 조회
        commonCodeRepository.findFetchByIdIn(
            findBusiness.getBusinessCategories().stream()
            .map(mapping -> mapping.getBusinessCategory().getId())
            .toList()
        );

        // hashTag 조회
        hashTagMappingRepository.findTagsByBoardId(findBusiness.getId());

        // 조회수 증가
        findBusiness.increaseHit();

        // 이전글
        boardRepository.findFirstByBusinessCategoryIdLessThanAndTypeAndStatusOrderByBusinessCategoryIdDesc(findBusiness.getBusinessCategory().getId(), CommonGroupType.BUSINESS_CATEGORY, UseStatus.ENABLED)
                .ifPresent(board -> result.put("prev", ApiBusinessResultDto.subInfoToDto(board)));

        // 다음글
        boardRepository.findFirstByBusinessCategoryIdGreaterThanAndTypeAndStatusOrderByBusinessCategoryIdAsc(findBusiness.getBusinessCategory().getId(), CommonGroupType.BUSINESS_CATEGORY, UseStatus.ENABLED)
                .ifPresent(board -> result.put("next", ApiBusinessResultDto.subInfoToDto(board)));

        // 업무 프로세스
        Map<String, List<ApiBusinessProcessResultDto>> resultBusinessProcess = businessProcessRepository.findByBusinessIdOrderById(findBusiness.getBusinessCategory().getId())
                .stream()
                .map(ApiBusinessProcessResultDto::entityToDto)
                .collect(Collectors.groupingBy((dto) -> dto.getType().toString().toLowerCase()));

        // result spec
        result.put("content", ApiBusinessResultDto.entityToDto(findBusiness));
        result.put("businessProcess", resultBusinessProcess);

        return ResponseDTO.<Map<String, Object>>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }
}
