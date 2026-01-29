package com.yk.brand.web.controller.api.search;

import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.app.search.SearchService;
import com.yk.brand.app.search.enums.SearchCategory;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.web.controller.api.board.dto.ApiBoardListResultDto;
import com.yk.brand.web.controller.api.common.dto.ApiCommonCodeResponseDTO;
import com.yk.brand.web.controller.api.search.dto.ApiIntegretedSearchResponseDTO;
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
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/search")
@Tag(name = "통합검색 > 키워드")
public class ApiIntegratedSearchController {

    private final SearchService searchService;
    private final BoardRepository boardRepository;

    /**
     * 통합검색
     */
    @GetMapping
    @Operation(summary = "통합검색", description = "통합검색을 진행합니다.")
    @Transactional
    public ResponseDTO<ApiIntegretedSearchResponseDTO> integratedSearch(
            @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable,
            @RequestParam(required = false,name = "keyword") String keyword,
            @RequestParam(required = false,name = "categories") Set<SearchCategory> categories,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {

        if((categories == null || categories.contains(SearchCategory.DEFAULT) || categories.contains(SearchCategory.ALL))
                && (keyword == null || keyword.isBlank()) ) {
            return ResponseDTO.<ApiIntegretedSearchResponseDTO>builder()
                    .code(200)
                    .message("Success")
                    .data(firstPage(pageable, businessCategory))
                    .build();
        }

        ApiIntegretedSearchResponseDTO result = searchService.integratedSearch(keyword, categories, pageable, businessCategory);

        return ResponseDTO.<ApiIntegretedSearchResponseDTO>builder()
                .code(200)
                .message("Success")
                .data(result)
                .build();
    }

    public ApiIntegretedSearchResponseDTO  firstPage(Pageable pageable, Long businessCategory)  {
        ApiIntegretedSearchResponseDTO result = ApiIntegretedSearchResponseDTO.builder().build();
        List<CommonGroupType> types = List.of(CommonGroupType.BUSINESS_CASE,
                CommonGroupType.CLIENT_REVIEW,
                CommonGroupType.QA,
                CommonGroupType.MEDIA_NEWS,
                CommonGroupType.CLASS_ACTION,
                CommonGroupType.NOTICE
        );

        /* businessCategory seq 유무 */
        boolean isBusinessCategoryValid = businessCategory != null && businessCategory > 0;

        // TODO 정책 변경 시 해당 목록에서 제외할 것 !
        /* business category 검증 제외할 것들 :: 업무분야(센터) 구분 없이 전체 공개 */
        EnumSet<CommonGroupType> EXCLUDED = EnumSet.of(
                CommonGroupType.BUSINESS_CATEGORY,  // 업무분야
                CommonGroupType.MEDIA_NEWS, // 언론보도
                CommonGroupType.NOTICE, // 공지사항
                CommonGroupType.CLASS_ACTION // 차액가맹금
        );

        types.forEach((type) -> {
            if (!EXCLUDED.contains(type) && isBusinessCategoryValid) {
                result.set(type, boardRepository.findAllByTypeAndStatusAndBusinessCategories(type, UseStatus.ENABLED, pageable, businessCategory).map(ApiBoardListResultDto::lawyerToDto));
            }else {
                result.set(type, boardRepository.findAllByTypeAndStatus(type, UseStatus.ENABLED, pageable).map(ApiBoardListResultDto::lawyerToDto));
            }
        });

        return result;
    }

    /**
     * 통합검색 - 업무분야
     */
    @Transactional
    @GetMapping("/business")
    @Operation(summary = "통합검색 - 업무분야", description = "업무분야 통합검색을 진행합니다.")
    public ResponseDTO<Page<ApiCommonCodeResponseDTO>> businessSearch(
            @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable,
            @RequestParam(required = false,name = "keyword") String keyword,
            @RequestParam(required = false,name = "businessCategory") Long businessCategory
    ) {

        Set<SearchCategory> categories = Set.of(SearchCategory.BUSINESS_CATEGORY); // 업무분야
        ApiIntegretedSearchResponseDTO result = searchService.integratedSearch(keyword, categories, pageable, businessCategory);

        return ResponseDTO.<Page<ApiCommonCodeResponseDTO>>builder()
                .code(200)
                .message("Success")
                .data(result.getBusinessCategories())
                .build();
    }

}
