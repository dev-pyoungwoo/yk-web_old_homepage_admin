package com.yk.brand.web.controller.api.error.history;

import com.yk.brand.domain.errorHistory.ErrorHistory;
import com.yk.brand.domain.errorHistory.ErrorHistoryRepository;
import com.yk.brand.web.utils.ResponseDTO;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/v1/error/history")
@RequiredArgsConstructor
public class ErrorHistoryController {

    private final ErrorHistoryRepository errorHistoryRepository;

    @GetMapping
    public ResponseDTO<?> findList(Pageable pageable) {
        Slice<ErrorHistory> allBy = errorHistoryRepository.findAllBy(pageable);

        return ResponseDTO.builder()
                .data(allBy)
                .code(200)
                .message("Success")
                .build();
    }

    @PostMapping("/")
    public ResponseDTO<?> addErrorHistory(HttpServletRequest request, ErrorHistorySaveDto dto) {
        ErrorHistory addErrorHistory = dto.toEntity(request);

        ErrorHistory lastByUrl = errorHistoryRepository.findFirstByUrlAndMessageOrderByIdDesc(addErrorHistory.getUrl(), addErrorHistory.getMessage());

        if(lastByUrl == null || !lastByUrl.getCreatedAt().equals(LocalDate.now())) {
            errorHistoryRepository.save(addErrorHistory);
        }

        return ResponseDTO.builder()
                .data("Success")
                .code(200)
                .message("Success")
                .build();
    }
}
