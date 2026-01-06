package com.yk.brand.web.controller.admin.counselor.dto;

import com.yk.brand.entity.Counselor;
import com.yk.brand.entity.Lawyer;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Builder
@AllArgsConstructor
@NoArgsConstructor( access = AccessLevel.PROTECTED)
@Getter @Setter
@ToString
public class CounselorInsertDTO {

  @Schema(description = "이름", example = "동길홍")
  private String name;
  @Schema(description = "이메일", example = "hong@gmail.com")
  private String email;
  @Schema(description = "번호", example = "01022223333")
  private String phone;

  public Counselor createEntity() {
    return Counselor.builder()
            .name(name)
            .email(email)
            .phone(phone)
            .build();
  }
}
