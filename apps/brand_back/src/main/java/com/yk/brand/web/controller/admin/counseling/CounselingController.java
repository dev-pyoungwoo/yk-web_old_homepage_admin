package com.yk.brand.web.controller.admin.counseling;

import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.app.counseling.CounselingService;
import com.yk.brand.app.counseling.pagecounseling.repository.PageCounselingRepository;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.entity.*;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.CounselingPageType;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.admin.board.dto.BoardListResultDto;
import com.yk.brand.web.controller.admin.counseling.dto.CounselingResponseDTO;
import com.yk.brand.web.controller.admin.counseling.dto.CounselingUpdateDTO;
import com.yk.brand.web.controller.admin.counseling.dto.search.CounselingCondition;
import com.yk.brand.web.controller.admin.lawyer.dto.BackgroundDTO;
import com.yk.brand.web.controller.admin.lawyer.dto.LawyerResponseDTO;
import com.yk.brand.web.controller.admin.lawyer.dto.LawyerUpadteDTO;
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
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.swing.text.html.Option;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/counseling")
@Tag(name = "상담 > 상담신청")
public class CounselingController {
    private final PageCounselingRepository pageCounselingRepository;
    private final CommonCodeRepository commonRepository;
    private final BoardRepository boardRepository;

    private final CounselingService counselingService;

    @Operation(summary = "상담신청리스트", description = "상담신청리스트")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "리스트조회 성공", useReturnTypeSchema = true)
    })
    @GetMapping
    public ResponseDTO<Page<CounselingResponseDTO>> getPageCounselingList(@ModelAttribute CounselingCondition counselingCondition, Pageable pageable) {

        Page<CounselingResponseDTO> pageResultData = pageCounselingRepository.findAllByTypeAsDto(pageable, counselingCondition);

        return
                ResponseDTO.<Page<CounselingResponseDTO>>builder()
                        .code(HttpStatus.OK.value())
                        .message("Success")
                        .timeStamp(LocalDateTime.now())
                        .data(pageResultData)
                        .build();
    }

    @Operation(summary = "상담신청 상세페이지", description = "상세페이지")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "상세페이지조회 성공", useReturnTypeSchema = true)
    })
    @GetMapping("{id}")
    public ResponseDTO<CounselingResponseDTO> getPageCounselingList(@PathVariable("id") Long id) {
        Counseling counselingResponseDTO = pageCounselingRepository.findById(id).orElseThrow(EntityNotFoundException::new);
        return
                ResponseDTO.<CounselingResponseDTO>builder()
                        .code(HttpStatus.OK.value())
                        .message("Success")
                        .timeStamp(LocalDateTime.now())
                        .data(getCounselingResponseDTO(counselingResponseDTO))
                        .build();
    }

    @Transactional
    @PatchMapping("/{id}")
    public ResponseEntity<ResponseDTO<CounselingResponseDTO>> updateLawyer(@PathVariable("id") Long id, @RequestBody CounselingUpdateDTO counselingUpdateDTO) throws Exception {
        Counseling counseling = pageCounselingRepository.findById(id).orElseThrow(EntityNotFoundException::new);
        getValidationReturnLawyer(counselingUpdateDTO.getBusinessParentId(), counselingUpdateDTO.getBusinessChildId(), counselingUpdateDTO.getBoardId(), counseling);
        counseling.stateUpdate(counselingUpdateDTO.getCounselingType() ,counselingUpdateDTO.getRegionCode(), counselingUpdateDTO.getCounselingStatus(), counselingUpdateDTO.getInflowPath(), counselingUpdateDTO.getCounselorName(), counselingUpdateDTO.getMemo());

        return ResponseEntity.ok(
                ResponseDTO.<CounselingResponseDTO>builder()
                        .code(HttpStatus.OK.value())
                        .message("Success")
                        .timeStamp(LocalDateTime.now())
                        .data(getCounselingResponseDTO(counseling))
                        .build()
        );
    }


    public CounselingResponseDTO getCounselingResponseDTO(Counseling counseling){
        return CounselingResponseDTO.builder()
                .id(counseling.getId())
                .counselingStatus(counseling.getCounselingStatus())
                .counselingPageType(counseling.getCounselingPageType())
                .counselingType(counseling.getCounselingType())
                .regionCode(counseling.getRegionCode())
//                .menuId(pageCounseling.getMenu().getId())
                .boardId(counseling.getBoard() == null ? null : counseling.getBoard().getId())
                .name(counseling.getName())
                .content(counseling.getContent())
                .phone(counseling.getPhone())
                .privacy(counseling.getPrivacy())
                .url(counseling.getUrl())
                .code(counseling.getCode())
                .inflowPath(counseling.getInflowPath())
                .price(counseling.getPrice())
                .counselorName(counseling.getCounselorName())
                .memo(counseling.getMemo())
                .requestDateTime(counseling.getCreatedAt().atZone(ZoneId.of("UTC")))
                .businessParentId(counseling.getBusinessParentId() == null ? null : counseling.getBusinessParentId().getId())
                .businessChildId(counseling.getBusinessChildId() == null ? null : counseling.getBusinessChildId().getId())
                .build();
    }

    //검증 로직
    public void getValidationReturnLawyer(Long businessParentId, Long businessChildId, Long boardId, Counseling counseling) throws Exception {
        //    CommonCode 존재 유무 검증
        CommonCode commonCodeBusinessParentId = commonRepository.findById(businessParentId)
                .orElseThrow(() -> new EntityNotFoundException("commonCodeBusinessParentId 존재 하지 않습니다."));

        CommonCode commonCodeBusinessChildId = null;
        if (businessChildId != null && businessChildId > 0) {
            commonCodeBusinessChildId = commonRepository.findById(businessChildId)
                    .orElseThrow(() -> new EntityNotFoundException("commonCodeBusinessChildId 존재 하지 않습니다."));
        }

        // boardId가 null이 아니고 0보다 클 때만 처리
        if (boardId != null && boardId > 0) {
            //    Board 존재 유무 검증
            Board board = boardRepository.findById(boardId)
                    .orElseThrow(() -> new EntityNotFoundException("boardId 존재 하지 않습니다."));
            counseling.setBoard(board);
        } else {
            // boardId가 null이거나 0 이하일 경우 board를 null로 설정
            counseling.setBoard(null);
        }



        counseling.setBusinessParentId(commonCodeBusinessParentId);
        counseling.setBusinessChildId(commonCodeBusinessChildId);
    }
}
