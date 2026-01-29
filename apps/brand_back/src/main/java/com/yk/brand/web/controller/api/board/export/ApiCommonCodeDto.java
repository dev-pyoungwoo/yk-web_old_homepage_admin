package com.yk.brand.web.controller.api.board.export;

import com.yk.brand.common.entity.CommonCode;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.Comment;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

@SuperBuilder
@Getter
@Setter
public class ApiCommonCodeDto extends ApiSimpleCommonCodeDto{
    @Comment("그룹 코드") private String groupCode;  //그룹 코드
    @Comment("내용") private String content;
    @Comment("순서") private int orderNumber;   //순서
    @Comment("Reference - 업무분야 키워드") private String reference01;
    @Comment("부모 ID") private List<CommonCode> children = new ArrayList<>();

    public static ApiCommonCodeDto entityToDto(CommonCode commonCode) {
        if(commonCode == null) {return null;}
        if(commonCode.getParent() == null) {
            return null;
        }
        return ApiCommonCodeDto.builder()
                .id(commonCode.getId())
                .groupCode(commonCode.getGroupCode())
                .code(commonCode.getCode())
                .name(commonCode.getName())
                .content(commonCode.getContent())
                .orderNumber(commonCode.getOrderNumber())
                .parent(ApiCommonCodeDto.entityToDto(commonCode.getParent()))
                .reference01(commonCode.getReference01())
                .build();
    }
}
