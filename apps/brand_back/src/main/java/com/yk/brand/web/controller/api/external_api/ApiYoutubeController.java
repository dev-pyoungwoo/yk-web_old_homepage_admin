package com.yk.brand.web.controller.api.external_api;

import com.yk.brand.app.api.youtube.YoutubeService;
import com.yk.brand.entity.Youtube;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/youtube")
@Tag(name = "외부 API > 유튜브")
class ApiYoutubeController {

    private final YoutubeService youtubeService;

    @GetMapping
    public ResponseDTO<ApiYoutubeResponseDto> getYoutubeRaw() {
        Youtube youtube = youtubeService.getYoutubeRaw();
        return ResponseDTO.<ApiYoutubeResponseDto>builder()
                .code(200)
                .message("조회 성공")
                .data(ApiYoutubeResponseDto.of(youtube))
                .build();
    }
}
