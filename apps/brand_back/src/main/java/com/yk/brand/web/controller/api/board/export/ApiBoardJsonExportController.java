package com.yk.brand.web.controller.api.board.export;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.app.business_process.repository.BusinessProcessRepository;
import com.yk.brand.app.lawyer.repository.LawyerRepository;
import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.common.repository.CommonCodeRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.entity.BusinessProcess;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Stream;

@RestController
@RequestMapping("/v1/board/json")
@RequiredArgsConstructor
public class ApiBoardJsonExportController {
    private final BoardRepository boardRepository;
    private final CommonCodeRepository commonCodeRepository;
    private final LawyerRepository lawyerRepository;
    private final BusinessProcessRepository businessProcessRepository;
    private final ObjectMapper om;


    @Transactional
    @GetMapping
    public List<JsonBoardDto> getBoardJsonExport(
            @RequestParam CommonGroupType commonGroupType
            ) {

        // 영속화
        List<CommonCode> all = commonCodeRepository.findAll();
        List<BusinessProcess> businessProcessSet = businessProcessRepository.findAll();
        lawyerRepository.findAll();

        List<Board> fetchAllByStatusAndType = boardRepository.findFetchAllByStatusAndTypeOrderByIdDesc(UseStatus.ENABLED, commonGroupType);
        return fetchAllByStatusAndType.stream().map(board -> {
            Function<String, List<ApiSimpleCommonCodeDto>> convertLawyer = (commonCodeString) -> {
                try {
                    Long[] longs = om.readValue(commonCodeString, Long[].class);

                    return Arrays.stream(longs).map(id -> all.stream().filter(code -> code.getId().equals(id)).findFirst())
                            .map(op -> op.orElse(null))
                            .filter(Objects::nonNull)
                            .map(ApiSimpleCommonCodeDto::entityToDto)
                            .toList();
                } catch (JsonProcessingException e) {
                    System.out.println("JSON parse error");
                }
                return new ArrayList<>();
            };
            JsonBoardDto jsonBoardDto = JsonBoardDto.entityToDto(board, convertLawyer);
            if(board.getBusinessCategory() != null) {
                List<ApiBusinessProcess> list = businessProcessSet.stream()
                        .filter(dbItem -> dbItem.getBusinessId().equals(board.getBusinessCategory().getId()))
                        .map(ApiBusinessProcess::entityToDto)
                        .toList();
                jsonBoardDto.setBusinessProcess(list);
            }
            return jsonBoardDto;
        }).toList();
    }
}
