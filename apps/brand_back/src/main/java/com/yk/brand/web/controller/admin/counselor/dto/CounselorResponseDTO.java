package com.yk.brand.web.controller.admin.counselor.dto;

import com.yk.brand.app.api.naver_works.core.NaverWorksType;
import com.yk.brand.entity.Counselor;
import lombok.*;

@Builder
@AllArgsConstructor
@NoArgsConstructor( access = AccessLevel.PROTECTED)
@Getter @Setter
@ToString
public class CounselorResponseDTO {
  private Long id;
  private String name;
  private String email;
  private String phone;
  private NaverWorksType type;

  public static CounselorResponseDTO toDto(Counselor counselor){
    return CounselorResponseDTO.builder()
            .id(counselor.getId())
            .name(counselor.getName())
            .email(counselor.getEmail())
            .phone(counselor.getPhone())
            .type(counselor.getType())
            .build();
  }
}
