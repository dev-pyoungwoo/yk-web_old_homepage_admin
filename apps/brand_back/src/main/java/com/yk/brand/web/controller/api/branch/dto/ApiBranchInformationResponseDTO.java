package com.yk.brand.web.controller.api.branch.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.embedded.Address;
import com.yk.brand.entity.BranchInformation;
import com.yk.brand.enums.RegionCode;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.util.List;

@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApiBranchInformationResponseDTO {
    @Schema(description = "id", example = "1")
    private Long id;

    @Schema(description = "지역 코드", example = "SEOUL")
    private RegionCode regionCode;

    @Schema(description = "지역 label", example = "서울")
    private String regionLabel;

    @Schema(description = "분사무소 이름", example = "창원 분사무소")
    private String name;

    @Schema(description = "분사무소 전화번호", example = "1577-1577")
    private String telephoneNumber;

    @Schema(description = "분사무소 주소", example = "{zipcode:우편번호, address:주소, addressDetail: 상세주소}")
    private Address address;

    @Schema(description = "분사무소 노출순서", example = "1")
    private int orderNumber;

    @Setter
    @Schema(description = "분사무소 소개 이미지 파일 경로")
    private List<String> branchIntroImage;

    @Setter
    @Schema(description = "약도 이미지 파일 경로")
    private String locationMapImage;

    @Schema(description = "외부 url")
    private String tempUrl;

    /**
     * Entity to DTO
     * @param branchInformation 분사무소 정보
     */
    @JsonIgnore
    public static ApiBranchInformationResponseDTO toDTO(BranchInformation branchInformation) {
        return ApiBranchInformationResponseDTO.builder()
                .id(branchInformation.getId())
                .regionCode(branchInformation.getRegionCode())
                .regionLabel(branchInformation.getRegionCode().getRegionCode())
                .name(branchInformation.getBranchName())
                .telephoneNumber(branchInformation.getTelephoneNumber())
                .tempUrl(branchInformation.getTempUrl())
                .address(branchInformation.getAddress())
                .orderNumber(branchInformation.getOrderNumber())
                .build();
    }
}
