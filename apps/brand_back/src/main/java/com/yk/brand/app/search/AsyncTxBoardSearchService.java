package com.yk.brand.app.search;

import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.entity.HashTag;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.web.controller.api.board.dto.ApiBoardListResultDto;
import com.yk.brand.web.controller.api.common.dto.ApiCommonCodeResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * 자기 호출의 경우 프록시를 타지 않음으로 service 분리
 */
@Service
@RequiredArgsConstructor
public class AsyncTxBoardSearchService {

    private final BoardRepository boardRepository;
    private final CommonCodeRepository commonCodeRepository;

    /*
    * 게시판 조회(업무분야 제외)
    * */
    @Async("ioExecutor")
    @Transactional(readOnly = true)
    public CompletableFuture<Page<ApiBoardListResultDto>> searchBoardByTypeAsync(
            CommonGroupType type, String keyword, Pageable pageable, HashTag hashTag, List<Long> boardIds, Long businessCategory) {

        Page<Board> boards = boardRepository.findSearchContentAll(
                type, UseStatus.ENABLED, pageable, keyword, hashTag, null, boardIds, businessCategory);

        return CompletableFuture.completedFuture(boards.map(ApiBoardListResultDto::lawyerToDto));
    }

    /* 업무분야 조회 */
    @Async("ioExecutor")
    @Transactional(readOnly = true)
    public CompletableFuture<Page<ApiCommonCodeResponseDTO>> searchBusinessCategoryAsync(
            CommonGroupType type, String keyword, Pageable pageable, HashTag hashTag, List<Long> boardIds, Long businessCategory) {

        // 실제 I/O/쿼리를 해당 스레드에서 수행
        Page<Board> boards = boardRepository.findSearchContentAll(
                type, UseStatus.ENABLED, pageable, keyword, hashTag, null, boardIds, businessCategory);

        Page<ApiBoardListResultDto> boardList = boards.map(ApiBoardListResultDto::lawyerToDto);

        Page<CommonCode> commonCodes = extractBusinessCategoryIds(boardList, pageable);

        Page<ApiCommonCodeResponseDTO> resultPage = commonCodes.isEmpty()
                ? Page.empty(pageable)
                : commonCodes.map(ApiCommonCodeResponseDTO::toDTOWithoutChildren);

        return CompletableFuture.completedFuture(resultPage);
    }

    /* (1,2차)업무분야 추출 */
    private Page<CommonCode> extractBusinessCategoryIds(Page<ApiBoardListResultDto> boardList, Pageable pageable) {
        Set<Long> businessCategories =  boardList.stream()
                .flatMap(board -> Stream.of(
                        board.getBusinessCategory().getId(),
                        board.getBusinessCategory().getParentId()
                ))
                .filter(Objects::nonNull) // null 방지 (optional)
                .collect(Collectors.toSet());

        if (!businessCategories.isEmpty()) {
            return commonCodeRepository.findAllByIdInAndUseStatus(businessCategories, pageable, UseStatus.ENABLED);
        }

        return Page.empty();
    }
}