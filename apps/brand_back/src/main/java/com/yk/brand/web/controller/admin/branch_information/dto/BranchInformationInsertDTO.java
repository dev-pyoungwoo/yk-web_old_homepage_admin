package com.yk.brand.web.controller.admin.branch_information.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.embedded.Address;
import com.yk.brand.entity.BranchInformation;
import com.yk.brand.enums.RegionCode;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Pattern;
import lombok.*;

@Builder
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class BranchInformationInsertDTO {

    @Schema(description = "지역코드", example = "SEOUL")
    private RegionCode regionCode;

    @Schema(description = "분사무소 이름", example = "순천 분사무소")
    private String branchName;

    @Pattern(regexp = "^(\\+\\d{1,3}[- ]?)?(\\d{2,4}-)?\\d{3,4}-\\d{4}$", message = "유효한 전화번호를 입력하세요")
    @Schema(description = "분사무소 전화번호", example = "8985-23")
    private String telephoneNumber;

    @Schema(description = "주소")
    private Address address;

    @Builder.Default
    @Schema(description = "노출 순서", example = "1")
    private int orderNumber = 0;

    @Schema(description = "상태", example = "ENABLED")
    private UseStatus status;

    @JsonIgnore
    public BranchInformation toEntity() {
        return BranchInformation.builder()
                .regionCode(regionCode)
                .branchName(branchName)
                .telephoneNumber(telephoneNumber)
                .address(address)
                .orderNumber(orderNumber)
                .status(status)
                .build();
    }
}
