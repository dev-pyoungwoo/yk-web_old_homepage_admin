package com.yk.brand.web.controller.admin.counselor;

import com.yk.brand.app.counselor.CounselorService;
import com.yk.brand.app.counselor.SaveCounselor;
import com.yk.brand.app.counselor.repository.CounselorRepository;
import com.yk.brand.entity.Counselor;
import com.yk.brand.web.controller.admin.counselor.dto.CounselorResponseDTO;
import com.yk.brand.web.utils.ResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/admin/v1/counselor")
@RequiredArgsConstructor
@Tag(name = "상담 > 상담사 정보")
public class CounselorController {
  private final CounselorService counselorService;
  private final CounselorRepository counselorRepository;


  @Operation(summary = "상담사 Select", description = "상담사 정보 조회")
  @ApiResponses(value = {
          @ApiResponse(responseCode = "200", description = "조회 성공", useReturnTypeSchema = true)
  })
  @GetMapping
  public ResponseEntity<?> getCounselors() {
    List<Counselor> all = counselorRepository.findAll();
    return ResponseEntity.ok(
            ResponseDTO.<List<CounselorResponseDTO>>builder()
                    .data(all.stream().map(CounselorResponseDTO::toDto).toList())
                    .code(HttpStatus.OK.value())
                    .message("Success")
                    .timeStamp(LocalDateTime.now())
                    .build()
    );
}

  @Operation(summary = "상담사 Insert", description = "상담사 정보 추가")
  @ApiResponses(value = {
          @ApiResponse(responseCode = "200", description = "추가 성공", useReturnTypeSchema = true)
  })
  @PostMapping
  public ResponseEntity<?> insertCounselor(@RequestBody SaveCounselor saveCounselor){
    Counselor counselor = counselorService.createCounselor(saveCounselor);
    return ResponseEntity.ok(
            ResponseDTO.<CounselorResponseDTO>builder()
                    .data(CounselorResponseDTO.toDto(counselor))
                    .code(HttpStatus.OK.value())
                    .message("Success")
                    .timeStamp(LocalDateTime.now())
                    .build()
    );
  }
  @Operation(summary = "상담사 Update", description = "상담사 정보 수정")
  @ApiResponses(value = {
          @ApiResponse(responseCode = "200", description = "수정 성공", useReturnTypeSchema = true)
  })
  @PutMapping("/{id}")
  public ResponseEntity<?> updateCounselor(@PathVariable Long id, @RequestBody SaveCounselor saveCounselor){
    Counselor counselor = counselorService.updateCounselor(id, saveCounselor);

    return ResponseEntity.ok(
            ResponseDTO.<CounselorResponseDTO>builder()
                    .data(CounselorResponseDTO.toDto(counselor))
                    .code(HttpStatus.OK.value())
                    .message("Success")
                    .timeStamp(LocalDateTime.now())
                    .build()
    );
  }

  @Operation(summary = "상담사 Delete", description = "상담사 정보 삭제")
  @ApiResponses(value = {
          @ApiResponse(responseCode = "200", description = "삭제 성공", useReturnTypeSchema = true)
  })
  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public ResponseEntity<?> deleteCounselor(@PathVariable(value = "id") Long id){
    counselorRepository.deleteById(id);
    return ResponseEntity.ok(
            ResponseDTO.<String>builder()
                    .data("Success")
                    .code(HttpStatus.OK.value())
                    .message("Success")
                    .timeStamp(LocalDateTime.now())
                    .build());
  }
}
