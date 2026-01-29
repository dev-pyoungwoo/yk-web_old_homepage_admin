package com.yk.brand.common.service.file;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class FileResponseDTO {
    @Schema(description = "파일 일련번호" ,example = "1")
    private Long id;

    @Schema(description = "파일 그룹 일련번호" ,example = "1")
    private Long groupId;

    @Schema(description = "파일 이름" ,example = "thumbnail2020.png")
    private String name;

    @Schema(description = "파일 경로" ,example = "/upload/thumbnail2020.png")
    private String path;

    @Schema(description = "파일 OriginName" ,example = "기본이미지.png")
    private String originalFileName;

    @Schema(description = "모바일 이미지 여부", example = "true")
    private boolean isMobile;
}
