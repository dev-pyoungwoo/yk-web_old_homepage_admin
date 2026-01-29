package com.yk.brand.web.controller.api.board.export;

import com.yk.brand.common.entity.CommonCode;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.Comment;

import java.util.Collection;
import java.util.List;

@SuperBuilder
@Getter
@Setter
public class ApiSimpleCommonCodeDto {
    protected Long id;
    @Comment("코드") protected String code;    //코드
    @Comment("코드명") protected String name;    //코드명
    @Comment("부모 코드") protected ApiSimpleCommonCodeDto parent;   //순서

    public static List<ApiSimpleCommonCodeDto> entityToDto(Collection<CommonCode> commonCodes) {
        return commonCodes.stream().map(ApiSimpleCommonCodeDto::entityToDto).toList();
    }

    public static ApiSimpleCommonCodeDto entityToDto(CommonCode commonCode) {
        if(commonCode == null) {return null;}
        if(commonCode.getParent() == null) {
            return null;
        }
        return ApiSimpleCommonCodeDto.builder()
                .id(commonCode.getId())
                .code(commonCode.getCode())
                .name(commonCode.getName())
                .parent(ApiSimpleCommonCodeDto.entityToDto(commonCode.getParent()))
                .build();
    }

    public String getFullName() {
        if(this.parent == null) return this.name;
        return parent.getFullName() + " / " + this.name;
    }

    public String getFullPath() {
        if(this.parent == null) return "/" + this.code;
        return parent.getFullPath() + "/" + this.code;
    }
}
