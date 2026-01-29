package com.yk.brand.web.controller.admin.center_information.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Schema(description = "센터 별로 등록될 META / Script 태그")
public class MetaDTO {

    @Schema(description = "head 내부에 삽입 될 태그", example = "[\"<meta name=\\\"description\\\" content=\\\"설명 텍스트\\\">\", \"<title>페이지 제목</title>\"]")
    private List<String> head;

    @Schema(description = "body 내부에 삽입 될 태그", example = "[\"<script src=\\\"/static/js/app.js\\\"></script>\"]")
    private List<String> body;

}
