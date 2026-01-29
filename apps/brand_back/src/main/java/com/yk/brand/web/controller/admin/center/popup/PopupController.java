package com.yk.brand.web.controller.admin.center.popup;

import com.yk.brand.app.center_information.CenterInformationService;
import com.yk.brand.app.popup.PopupService;
import com.yk.brand.app.popup.repository.PopupRepository;
import com.yk.brand.common.service.file.FileResponseDTO;
import com.yk.brand.common.service.file.FileSaveDTO;
import com.yk.brand.common.service.file.FileService;
import com.yk.brand.common.service.file.repository.FileGroupRepository;
import com.yk.brand.common.service.file.repository.FileStoreRepository;
import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Popup;
import com.yk.brand.exception.EntityNotFoundException;
import com.yk.brand.web.controller.admin.center.popup.dto.PopupInsertDTO;
import com.yk.brand.web.controller.admin.center.popup.dto.PopupResponseDTO;
import com.yk.brand.web.controller.admin.center.popup.dto.PopupUpdateDTO;
import com.yk.brand.web.controller.admin.center_information.dto.CenterInformationResponseDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/center/popup")
@Tag(name = "센터 > 팝업")
public class PopupController {

    private final PopupRepository popupRepository;
    private final PopupService popupService;
    private final FileStoreRepository fileStoreRepository;
    private final FileGroupRepository fileGroupRepository;
    private final FileService fileService;
    private final CenterInformationService centerInformationService;

    /**
     * 팝업 등록
     * @param popupInsertDTO :: 등록 정보
     */
    @PostMapping
    @Operation(summary = "팝업 등록", description = "팝업를 등록합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "팝업 등록 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<PopupResponseDTO> insertPopup(
            @Valid @RequestPart(value = "dto", required = false) PopupInsertDTO popupInsertDTO,
            @RequestPart(value = "file", required = false) MultipartFile file
    ) {
        CenterInformation center = popupInsertDTO.getCenterSeq() > 0 ?
                centerInformationService.findCenterById(popupInsertDTO.getCenterSeq())
                : null;
        Popup insertPopup = popupInsertDTO.toEntity();
        insertPopup.setCenter(center);

        handleFileAndSetThumbnail(file, insertPopup);

        Popup newPopup = popupService.createPopup(insertPopup);

        return ResponseDTO.<PopupResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(PopupResponseDTO.toDTO(newPopup))
                .build();

    }

    /**
     * 팝업 일괄 삭제
     * @param popupIds  id 값을 리스트로 받음
     */
    @DeleteMapping
    @Operation(summary = "팝업 일괄 삭제", description = "팝업을 일괄 삭제합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "팝업 삭제 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<String> deletePopup(
            @RequestBody List<Long> popupIds
    ) {

        popupService.deletePopup(popupIds);

        return ResponseDTO.<String>builder()
                .code(HttpStatus.NO_CONTENT.value()) // 204
                .message("Success")
                .data("게시글이 삭제되었습니다.")
                .build();
    }

    /**
     * 팝업 단일 삭제
     * @param id :: 팝업 SEQ
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "팝업 단일 삭제", description = "팝업을 삭제합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "팝업 삭제 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<String> deletePopupSingle(
            @PathVariable(value = "id") Long id
    ) {

        popupService.deletePopupSingle(id);

        return ResponseDTO.<String>builder()
                .code(HttpStatus.NO_CONTENT.value())
                .message("Success")
                .data("게시글이 삭제되었습니다.")
                .build();
    }

    /**
     * 팝업 데이터 목록 조회하기
     */
    @GetMapping
    @Operation(summary = "팝업 리스트 조회", description = "팝업을 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "팝업 조회 성공",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = PopupResponseDTO.class))))
    })
    @Transactional
    public ResponseDTO<List<PopupResponseDTO>> selectPopups() {

        List<Popup> data = popupRepository.findFetchAllBy();
        List<PopupResponseDTO> result = data.stream()
                .map(this::convertToPopupResponseDTO)
                .toList();

        return ResponseDTO.<List<PopupResponseDTO>>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();

    }

    /**
     * 팝업 단건 조회
     * @param id    :: 팝업 SEQ
     */
    @GetMapping("/{id}")
    @Operation(summary = "팝업 단건 조회", description = "팝업을 조회합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "팝업 조회 성공",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = PopupResponseDTO.class))))
    })
    public ResponseDTO<PopupResponseDTO> selectPopup(
            @PathVariable("id") Long id
    ) {
        Popup popup = popupRepository.findFetchById(id).orElseThrow(EntityNotFoundException::new);

        PopupResponseDTO response = convertToPopupResponseDTO(popup);

        // 파일 호출
        if (popup.getThumbnail() != null) {
            List<FileResponseDTO> files = fileService.selectFileList(popup.getThumbnail().getId());
            response.setThumbnail(files);
        }

        return ResponseDTO.<PopupResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(response)
                .build();
    }

    @GetMapping("/{orderNumber}/{centerSeq}")
    @Operation(summary = "팝업 순서 확인", description = "팝업 순서를 확인 합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "팝업 조회 성공",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = PopupResponseDTO.class))))
    })
    public ResponseDTO<PopupResponseDTO> selectPopupsOrderNumber(
            @PathVariable("orderNumber") int orderNumber,
            @PathVariable("centerSeq") Long centerSeq
    ) {
        List<Popup> popup;
        if (centerSeq > 0) {
            CenterInformation center = centerInformationService.findCenterById(centerSeq);
            popup = popupRepository.findByOrderNumberAndCenter(orderNumber, center);
        }else { // center SEQ 값이 없는 경우(0) IS NULL 조건으로 조회
            popup = popupRepository.findByOrderNumberAndCenterIsNull(orderNumber);
        }

        PopupResponseDTO result = Optional.ofNullable(popup)
                .filter(list -> !list.isEmpty())
                .map(list -> PopupResponseDTO.toDTO(list.getFirst()))
                .orElse(null);

        return ResponseDTO.<PopupResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(result)
                .build();
    }

    @PatchMapping("/{id}")
    @Operation(summary = "팝업 수정", description = "팝업을 수정합니다")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "팝업 수정 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<PopupResponseDTO> updatePopup(
            @PathVariable(value = "id") Long id,
            @Valid @RequestPart(value = "dto", required = false) PopupUpdateDTO popupUpdateDTO,
            @RequestPart(value = "file", required = false) MultipartFile file
    ) {

        Popup updatePopup = popupUpdateDTO.toEntity();
        handleFileAndSetThumbnail(file, updatePopup);

        Popup popup = popupService.updatePopup(id, updatePopup);

        return ResponseDTO.<PopupResponseDTO>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(PopupResponseDTO.toDTO(popup))
                .build();
    }

    /**
     * 파일 업로드 및 저장
     * @param file : 업로드 파일
     * @param popup : 팝업 엔티티
     */
    private void handleFileAndSetThumbnail(MultipartFile file, Popup popup) {
        if (file == null) return;
        FileSaveDTO thumbnail = FileSaveDTO.builder().file(file).isMobile(false).build();
        popup.setThumbnail(fileService.upload(thumbnail));
    }

    /**
     * POPUP ENTITY TO DTO
     * @param popup :: ENTITY
     */
    private PopupResponseDTO convertToPopupResponseDTO(Popup popup) {
        PopupResponseDTO popupResponseDTO = PopupResponseDTO.toDTO(popup);
        if (popup.getCenter() != null) {
            popupResponseDTO.setCenter(CenterInformationResponseDTO.toDTO(popup.getCenter()));
        }
        return popupResponseDTO;
    }

}
