package com.yk.brand.app.api.naver_works;//package com.yk.brand.common.utils.naverworks;
//
//import jakarta.validation.Valid;
//import kr.co.yklawfirm.hr.utils.ResponseDTO;
//import lombok.RequiredArgsConstructor;
//import org.springframework.http.HttpStatus;
//import org.springframework.web.bind.annotation.*;
//
//@RestController
//@RequiredArgsConstructor
//@RequestMapping("/api/naver-works/bot-send")
//public class NaverWorksController {
//
//    private final NaverWorksService naverWorksService;
//
//    @PostMapping
//    public ResponseDTO<String> botSend(@Valid @RequestBody NaverWorksBotSendDto naverWorksBotSendDto) {
//
//        naverWorksService.sendMessages(naverWorksBotSendDto.getEmails(), naverWorksBotSendDto.getMessage());
//
//        return ResponseDTO.<String>builder()
//                .code(HttpStatus.OK)
//                .data("네이버웍스 알림 요청 완료")
//                .build();
//    }
//}
