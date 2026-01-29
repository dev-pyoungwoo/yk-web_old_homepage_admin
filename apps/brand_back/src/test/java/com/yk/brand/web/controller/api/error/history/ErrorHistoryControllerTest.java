package com.yk.brand.web.controller.api.error.history;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.yk.brand.domain.errorHistory.ErrorHistory;
import com.yk.brand.domain.errorHistory.ErrorHistoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class ErrorHistoryControllerTest {

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @Mock
    private ErrorHistoryRepository errorHistoryRepository;

    @InjectMocks
    private ErrorHistoryController errorHistoryController;

    @BeforeEach
    void setUp() {
        // MockMvc 설정 (Security 없음)
        mockMvc = MockMvcBuilders.standaloneSetup(errorHistoryController).build();

        // ObjectMapper 설정 (LocalDateTime 처리)
        objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());
    }

    @Test
    @DisplayName("에러 히스토리 저장 성공 - JSON Body")
    void addErrorHistory_WithJsonBody_Success() throws Exception {
        // given
        ErrorHistorySaveDto dto = new ErrorHistorySaveDto("Test error occurred");

        // when & then
        mockMvc.perform(
                        post("/v1/error/history/")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(dto))
                                .header("User-Agent", "Mozilla/5.0")
                )
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.message").value("Success"))
                .andExpect(jsonPath("$.data").value("Success"))
                .andExpect(jsonPath("$.timeStamp").exists());

        // verify
        verify(errorHistoryRepository, times(1)).save(any(ErrorHistory.class));
    }

    @Test
    @DisplayName("에러 히스토리 저장 - Form Parameter")
    void addErrorHistory_WithFormParam_Success() throws Exception {
        // when & then
        mockMvc.perform(
                        post("/v1/error/history/")
                                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                                .param("message", "Form parameter error")
                                .header("User-Agent", "Chrome/120.0.0.0")
                )
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.message").value("Success"))
                .andExpect(jsonPath("$.data").value("Success"));

        verify(errorHistoryRepository).save(any(ErrorHistory.class));
    }

    @Test
    @DisplayName("에러 히스토리 실패 - Form Parameter")
    void addErrorHistory_WithFormParam_Error() throws Exception {
        // when & then
        mockMvc.perform(
                        post("/v1/error/history/")
                                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                                .param("message", "Form parameter error")
                                .header("User-Agent", "Chrome/120.0.0.0")
                )
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.message").value("Success"))
                .andExpect(jsonPath("$.data").value("Success"));
    }
}