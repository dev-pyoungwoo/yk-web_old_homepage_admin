package com.yk.brand.export_data;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.app.lawyer.repository.LawyerRepository;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.entity.Lawyer;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.export_data.dto.BoardSimpleDto;
import com.yk.brand.web.controller.admin.lawyer.LawyerController;
import com.yk.brand.web.controller.admin.lawyer.dto.LawyerResponseDTO;
import com.yk.brand.web.controller.api.lawyer.dto.ApiLawyerResponseDTO;
import com.yk.brand.web.utils.ResponseDTO;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;

import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@SpringBootTest
@Transactional
public class DBDataExportTest {

    @Autowired CommonCodeRepository commonCodeRepository;
    @Autowired BoardRepository boardRepository;
    @Autowired LawyerRepository lawyerRepository;
    @Autowired LawyerController lawyerController;
    @Autowired ObjectMapper mapper;

    @Test
    void exportBusinessCase() throws Exception {
        Pageable pageable = Pageable.ofSize(9999999);
        Page<Board> allByTypeAndStatus = boardRepository.findAllByTypeAndStatus(
                CommonGroupType.BUSINESS_CASE, UseStatus.ENABLED, pageable
        );

        Page<BoardSimpleDto> pageData = allByTypeAndStatus.map(BoardSimpleDto::toDto);
        List<BoardSimpleDto> content = pageData.getContent();

        // 1) JSON 문자열로 변환
        String json = toPrettyJson(content);

        // 2) 현재 클래스(DBDataExportTest)가 로드된 폴더에 파일로 저장
        Path saved = exportJsonToCurrentFolder("business_case_content", json);

        System.out.println("JSON 파일 저장 경로: " + saved.toAbsolutePath());
    }

    @Test
    void exportClientReview() throws Exception {
        Pageable pageable = Pageable.ofSize(9999999);
        Page<Board> allByTypeAndStatus = boardRepository.findAllByTypeAndStatus(
                CommonGroupType.CLIENT_REVIEW, UseStatus.ENABLED, pageable
        );

        Page<BoardSimpleDto> pageData = allByTypeAndStatus.map(BoardSimpleDto::toDto);
        List<BoardSimpleDto> content = pageData.getContent();

        // 1) JSON 문자열로 변환
        String json = toPrettyJson(content);

        // 2) 현재 클래스(DBDataExportTest)가 로드된 폴더에 파일로 저장
        Path saved = exportJsonToCurrentFolder("clientReview_content", json);

        System.out.println("JSON 파일 저장 경로: " + saved.toAbsolutePath());
    }

    @Test
    void exportCommonCode() throws Exception {
        Pageable pageable = Pageable.ofSize(9999999);
        Page<Board> allByTypeAndStatus = boardRepository.findAllByTypeAndStatus(
                CommonGroupType.BUSINESS_CATEGORY, UseStatus.ENABLED, pageable
        );

        Page<BoardSimpleDto> pageData = allByTypeAndStatus.map(BoardSimpleDto::toDto);
        List<BoardSimpleDto> content = pageData.getContent();

        // 1) JSON 문자열로 변환
        String json = toPrettyJson(content);

        // 2) 현재 클래스(DBDataExportTest)가 로드된 폴더에 파일로 저장
        Path saved = exportJsonToCurrentFolder("business", json);

        System.out.println("JSON 파일 저장 경로: " + saved.toAbsolutePath());
    }

    @Test
    void exportLawyer() throws Exception {
        List<ApiLawyerResponseDTO> list = lawyerRepository.findAll().stream().filter(lawyer -> lawyer.getUseStatus().equals(UseStatus.ENABLED))
                .map(ApiLawyerResponseDTO::entityToDto).toList();


        // 1) JSON 문자열로 변환
        String json = toPrettyJson(list);

        // 2) 현재 클래스(DBDataExportTest)가 로드된 폴더에 파일로 저장
        Path saved = exportJsonToCurrentFolder("lawyer_content", json);

        System.out.println("JSON 파일 저장 경로: " + saved.toAbsolutePath());
    }



    private String toPrettyJson(Object data) throws Exception {
        return mapper.writerWithDefaultPrettyPrinter().writeValueAsString(data);
    }

    private Path exportJsonToCurrentFolder(String baseFileName, String json) throws Exception {
        Path dir = resolveCurrentClassFolder();
        String timestamp = DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss").format(LocalDateTime.now());
        Path file = dir.resolve(baseFileName + "_" + timestamp + ".json");

        Files.writeString(
                file,
                json,
                StandardCharsets.UTF_8,
                StandardOpenOption.CREATE,
                StandardOpenOption.TRUNCATE_EXISTING,
                StandardOpenOption.WRITE
        );
        return file;
    }

    private Path resolveCurrentClassFolder() throws Exception {
        URL url = DBDataExportTest.class.getResource("");
        if (url == null) {
            throw new IllegalStateException("현재 클래스 폴더를 찾을 수 없습니다.");
        }
        return Paths.get(url.toURI());
    }
}