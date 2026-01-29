package com.yk.brand.web.controller.api.search;

import com.yk.brand.app.hash_tag.HashTagRepository;
import com.yk.brand.app.search.enums.SearchCategory;
import com.yk.brand.entity.HashTag;
import com.yk.brand.web.controller.api.search.dto.ApiHashTagResponseDTO;
import com.yk.brand.web.controller.api.search.dto.ApiIntegretedSearchResponseDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Set;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/hashTag")
@Tag(name = "통합검색 > 해시태그")
public class ApiHashTagController {

    private final HashTagRepository hashTagRepository;

    @GetMapping
    @Operation(summary = "해시태그 조회", description = "해시태그 데이터를 조회 합니다.")
    @Transactional
    public ResponseDTO<List<ApiHashTagResponseDTO>> integratedSearch() {
        List<HashTag> allData = hashTagRepository.findAll();
        List<ApiHashTagResponseDTO> result = allData.stream()
                .map(ApiHashTagResponseDTO::toDTO)
                .toList();

        return ResponseDTO.<List<ApiHashTagResponseDTO>>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }

}
