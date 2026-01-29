package com.yk.brand.web.controller.api.board;

import com.yk.brand.app.board.repository.NaverPlaceRepositoty;
import com.yk.brand.entity.NaverPlace;
import com.yk.brand.web.controller.api.board.dto.ApiNaverPlaceResponseDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;

@Transactional
@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/board/naver_place")
@Tag(name = "게시판 > 네이버 플레이스 후기")
public class ApiNaverPlaceController {

    private final NaverPlaceRepositoty naverPlaceRepositoty;

    @GetMapping
    @Operation(summary = "네이버 플레이스 조회", description = "네이버 플레이스 데이터를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "네이버 플레이스 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<?> selectNaverPlace(
            @PageableDefault(sort = "authoredAt", direction = Sort.Direction.DESC) Pageable pageable
    ) throws IOException {
        // return Object
        HashMap<String, Object> result = new HashMap<String, Object>();

        // 전체 데이터 조회
        List<NaverPlace> naverPlaces = naverPlaceRepositoty.findFetchAllBy(pageable);

        // 1. 전체 데이터 DTO
        List<ApiNaverPlaceResponseDTO> naverPlaceResponseDTOS = naverPlaces.stream()
                .map(ApiNaverPlaceResponseDTO::toDTO)
                .toList();

        // last. Set
        result.put("naverPlace", naverPlaceResponseDTOS);

        return ResponseDTO.builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    @GetMapping("/{id}")
    @Operation(summary = "네이버 플레이스 조회(분사무소별)", description = "네이버 플레이스 데이터를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "네이버 플레이스 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<?> getNaverPlacesByBranch(
            @PageableDefault(sort = "authoredAt", direction = Sort.Direction.DESC) Pageable pageable,
            @PathVariable("id") Long id
    ) throws IOException {
        // return Object
        HashMap<String, Object> result = new HashMap<String, Object>();

        // 전체 데이터 조회
        List<NaverPlace> naverPlaces = naverPlaceRepositoty.findByBranchId(id, pageable);

        // 1. 전체 데이터 DTO
        List<ApiNaverPlaceResponseDTO> naverPlaceResponseDTOS = naverPlaces.stream()
                .map(ApiNaverPlaceResponseDTO::toDTO)
                .toList();

        // last. Set
        result.put("naverPlace", naverPlaceResponseDTOS);

        return ResponseDTO.builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

}
