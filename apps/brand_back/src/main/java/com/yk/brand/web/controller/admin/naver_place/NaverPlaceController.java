package com.yk.brand.web.controller.admin.naver_place;

import com.yk.brand.app.board.repository.NaverPlaceRepositoty;
import com.yk.brand.entity.NaverPlace;
import com.yk.brand.web.controller.admin.naver_place.dto.NaverPlaceResponseDTO;
import com.yk.brand.web.controller.admin.naver_place.dto.search.NaverPlaceCondition;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;

@Transactional
@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/naver_place")
@Tag(name = "후기 > 네이버 플레이스 후기")
public class NaverPlaceController {

    private final NaverPlaceRepositoty naverPlaceRepositoty;

    @GetMapping
    @Operation(summary = "네이버 플레이스 조회", description = "네이버 플레이스 데이터를 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "네이버 플레이스 조회 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<Page<NaverPlaceResponseDTO>> selectNaverPlace(
            @PageableDefault(sort = "authoredAt", direction = Sort.Direction.DESC) Pageable pageable,
            @ModelAttribute NaverPlaceCondition condition
    ) throws IOException {
        // 전체 데이터 조회
        Page<NaverPlace> naverPlaces = naverPlaceRepositoty.findByCondition(condition, pageable);

        return ResponseDTO.<Page<NaverPlaceResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(naverPlaces.map(NaverPlaceResponseDTO::toDTO))
                .build();
    }

}
