package com.yk.brand.common.service.file;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;
import org.springframework.web.multipart.MultipartFile;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class FileSaveDTO {
    @Schema(description = "업로드 할 파일", example = "file")
    private MultipartFile file;

    @Builder.Default
    @Schema(description = "모바일 이미지 여부", example = "true")
    private boolean isMobile = false;
}
