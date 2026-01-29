package com.yk.brand.web.controller.admin.branch_information.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.common.service.file.FileResponseDTO;
import com.yk.brand.embedded.Address;
import com.yk.brand.entity.BranchInformation;
import com.yk.brand.enums.RegionCode;
import com.yk.brand.enums.UseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.util.List;

@Builder
@Getter
@AllArgsConstructor
@ToString
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class BranchInformationResponseDTO {

    @Schema(description = "seq", example = "1")
    private Long id;

    @Schema(description = "지역코드", example = "SEOUL")
    private RegionCode regionCode;

    @Schema(description = "분사무소 이름", example = "순천 분사무소")
    private String branchName;

    @Schema(description = "분사무소 전화번호", example = "8985-23")
    private String telephoneNumber;

    @Schema(description = "주소", example = "8985-23")
    private Address address;

    @Schema(description = "노출 순서", example = "1")
    private int orderNumber;

    @Schema(description = "상태", example = "ENABLED")
    private UseStatus status;

    @Setter
    @Schema(description = "약도 이미지")
    private FileResponseDTO locationMapImage;

    @Setter
    @Schema(description = "분사무소 소개 이미지")
    private List<FileResponseDTO> branchIntroImage;

    /**
     * Entity to DTO
     * @param branchInformation :: entity
     * @return BranchInformationResponseDTO
     */
    @JsonIgnore
    public static BranchInformationResponseDTO toDTO(BranchInformation branchInformation) {
        return BranchInformationResponseDTO.builder()
                .id(branchInformation.getId())
                .regionCode(branchInformation.getRegionCode())
                .branchName(branchInformation.getBranchName())
                .telephoneNumber(branchInformation.getTelephoneNumber())
                .orderNumber(branchInformation.getOrderNumber())
                .address(branchInformation.getAddress())
                .status(branchInformation.getStatus())
                .build();
    }
}
