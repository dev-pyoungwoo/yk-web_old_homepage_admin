package com.yk.brand.web.controller.admin.common;

import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.common.service.file.FileSaveDTO;
import com.yk.brand.common.service.file.FileService;
import com.yk.brand.web.controller.admin.board.dto.BoardBusinessCaseResultDto;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/common")
@Tag(name = "단건 파일 업로드")
public class CommonController {

    private final FileService fileService;

    @PostMapping("/file_upload")
    @Operation(summary = "파일 단건 업로드", description = "파일을 업로드합니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "업로드 등록 성공",
                    useReturnTypeSchema = true)
    })
    public ResponseDTO<String> fileUpload(
            @RequestPart(value = "uploadFile", required = false) MultipartFile uploadFile
    ){

        AtomicReference<String> imagePathRef = new AtomicReference<>("");

        Optional.ofNullable(uploadFile).ifPresent(file -> {
            FileSaveDTO fileSaveDto = FileSaveDTO.builder().file(file).build();
            FileGroup upload = fileService.upload(fileSaveDto);
            imagePathRef.set(upload.getFiles().getFirst().getPath());
        });

        String imagePath = imagePathRef.get();

        return ResponseDTO.<String>builder()
                .code(HttpStatus.OK.value())
                .message("Success")
                .data(imagePath)
                .build();
    }

}
