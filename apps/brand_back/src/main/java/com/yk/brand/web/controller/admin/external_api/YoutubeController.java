package com.yk.brand.web.controller.admin.external_api;

import com.yk.brand.app.api.youtube.YoutubeService;
import com.yk.brand.entity.Youtube;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/v1/api/youtube")
@Tag(name = "외부 API > 유튜브")
class YoutubeController {

    private final YoutubeService youtubeService;

    @GetMapping
    public ResponseDTO<YoutubeResponseDto> getYoutubeRaw() {
        Youtube youtube = youtubeService.getYoutubeRaw();
        return ResponseDTO.<YoutubeResponseDto>builder()
            .code(200)
            .message("조회 성공")
            .data(YoutubeResponseDto.of(youtube))
            .build();
    }

    @PostMapping
    public ResponseDTO<YoutubeResponseDto> saveYoutube(@Valid @RequestBody YoutubeSaveDto youtubeSaveDto) {
        Youtube youtube = youtubeSaveDto.toEntity();
        Youtube savedYoutube = youtubeService.saveYoutube(youtube);

        return ResponseDTO.<YoutubeResponseDto>builder()
            .code(200)
            .message("저장 성공")
            .data(YoutubeResponseDto.of(savedYoutube))
            .build();
    }
}
