package com.yk.brand.web.controller.admin.lawyer.dto;

import lombok.*;

@Builder
@AllArgsConstructor
@NoArgsConstructor( access = AccessLevel.PROTECTED)
@Getter
@Setter
@ToString
public class LawyerCenterMappingDTO {
    private Long id;
    private Long lawyerId;
    private Long centerId;
    private Long orderNumber;

}
