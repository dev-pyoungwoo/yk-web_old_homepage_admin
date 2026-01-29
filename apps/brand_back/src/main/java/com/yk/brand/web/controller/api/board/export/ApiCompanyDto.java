package com.yk.brand.web.controller.api.board.export;

import com.yk.brand.common.entity.FileGroup;
import com.yk.brand.embedded.Address;
import com.yk.brand.entity.BranchInformation;
import com.yk.brand.enums.RegionCode;
import lombok.Builder;
import lombok.Data;
import org.hibernate.annotations.Comment;

import java.util.List;

@Data
@Builder
public class ApiCompanyDto {
    @Comment("지역 코드") private RegionCode regionCode;
    @Comment("지사명") private String branchName;
    @Comment("연락처") private String telephoneNumber;
    private Address address;
    @Comment("노출 순서") private int orderNumber = 0;
    @Comment("약도 이미지") private List<ApiFileDto> locationMapImage;
    @Comment("분사무소 소개 이미지") private List<ApiFileDto> branchIntroImage;
    @Comment("외부 연결 url ( 임시 - 추후 폐기 )") private String tempUrl;

    public static ApiCompanyDto dto(BranchInformation branchInformation) {
        if(branchInformation == null) {return null;}
        return ApiCompanyDto.builder()
                .regionCode(branchInformation.getRegionCode())
                .branchName(branchInformation.getBranchName())
                .telephoneNumber(branchInformation.getTelephoneNumber())
                .tempUrl(branchInformation.getTempUrl())
                .address(branchInformation.getAddress())
                .orderNumber(branchInformation.getOrderNumber())
                .locationMapImage(ApiFileDto.dto(branchInformation.getLocationMapImage()))
                .branchIntroImage(ApiFileDto.dto(branchInformation.getBranchIntroImage()))
                .build();
    }
}
