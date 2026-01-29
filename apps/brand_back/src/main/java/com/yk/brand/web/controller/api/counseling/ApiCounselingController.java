package com.yk.brand.web.controller.api.counseling;

import com.yk.brand.app.api.naver_works.NaverWorksService;
import com.yk.brand.app.api.naver_works.core.NaverWorksType;
import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.app.counseling.pagecounseling.repository.PageCounselingRepository;
import com.yk.brand.app.counselor.repository.CounselorRepository;
import com.yk.brand.app.menu.repository.UserMenuRepository;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.entity.Counseling;
import com.yk.brand.entity.mapping.UserMenu;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.api.counseling.dto.ApiCounselingInsertDTO;
import com.yk.brand.web.controller.api.counseling.dto.ApiCounselingResponseDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.CollectionUtils;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/counseling")
@Tag(name = "Global > 상담신청")
public class ApiCounselingController {
    private final NaverWorksService naverWorksService;
    private final PageCounselingRepository pageCounselingRepository;
    private final CounselorRepository counselorRepository;
    private final UserMenuRepository userMenuRepository;
    private final CommonCodeRepository commonRepository;
    private final BoardRepository boardRepository;


    @Operation(summary = "상담신청", description = "상담신청하기")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "추가 성공", useReturnTypeSchema = true)
    })
    @PostMapping
    public ResponseEntity<ResponseDTO<ApiCounselingResponseDTO>> insertPageCounseling(
            @RequestParam(name = "type", required = true, defaultValue = "MAIN_OFFICE") NaverWorksType type,
            @RequestBody @Valid ApiCounselingInsertDTO apiPageCounselingInsertDTO) throws Exception {

        Counseling pageCounseling = getValidationReturnLawyer(
                apiPageCounselingInsertDTO.getMenuId(),
                apiPageCounselingInsertDTO.getBusinessParentId(),
                apiPageCounselingInsertDTO.getBoardId(),
                apiPageCounselingInsertDTO.createEntity()
        );

        Counseling pageCounselingCheckData = pageCounselingRepository.save(pageCounseling);

        List<String> counselorEmails = counselorRepository.findEmails(type);
        if (!CollectionUtils.isEmpty(counselorEmails)) {
            naverWorksService.sendMessages(type, counselorEmails, pageCounseling.getCounselingType().getDescription() + "상담 신청이 들어왔습니다.");
        }

        return ResponseEntity.ok(
                ResponseDTO.<ApiCounselingResponseDTO>builder()
                        .code(HttpStatus.OK.value())
                        .message("Success")
                        .timeStamp(LocalDateTime.now())
                        .data(getApiPageCounselingResponseDTO(pageCounseling))
                        .build());
    }

    public ApiCounselingResponseDTO getApiPageCounselingResponseDTO(Counseling pageCounseling) {
        return ApiCounselingResponseDTO.builder()
//                .counselingStatus(pageCounseling.getCounselingStatus())
//                .counselingPageType(pageCounseling.getCounselingPageType())
//                .counselingType(pageCounseling.getCounselingType())
//                .regionCode(pageCounseling.getRegionCode())
//                .menuId(pageCounseling.getMenu().getId())
                .name(pageCounseling.getName())
                .content(pageCounseling.getContent())
                .phone(pageCounseling.getPhone())
                .businessParentId(pageCounseling.getBusinessParentId().getId())
//                .businessChildId(pageCounseling.getBusinessChildId().getId())
//                .privacy(pageCounseling.getPrivacy())
//                .url(pageCounseling.getUrl())
//                .code(pageCounseling.getCode())
//                .inflowPath(pageCounseling.getInflowPath())
//                .price(pageCounseling.getPrice())
//                .memo(pageCounseling.getMemo())
                .build();
    }

    //검증 로직
    public Counseling getValidationReturnLawyer(Long menuId, Long businessParentId, Long boardId, Counseling counseling) throws Exception {
        //    Menu 존재 유무 검증
        UserMenu userMenu = userMenuRepository.findById(menuId)
                .orElseThrow(() -> new EntityNotFoundException("menuId 존재 하지 않습니다."));

        //    CommonCode 존재 유무 검증
        CommonCode commonCodeBusinessParentId = commonRepository.findById(businessParentId)
                .orElseThrow(() -> new EntityNotFoundException("commonCodeBusinessParentId 존재 하지 않습니다."));

        //    Board 존재 유무 검증
        if (boardId != null && boardId > 0) {
            Board board = boardRepository.findById(boardId)
                    .orElseThrow(() -> new EntityNotFoundException("boardId 존재 하지 않습니다." + boardId));
            counseling.setBoard(board);
        }
        counseling.setUserMenu(userMenu);
        counseling.setBusinessParentId(commonCodeBusinessParentId);

        return counseling;
    }
}
