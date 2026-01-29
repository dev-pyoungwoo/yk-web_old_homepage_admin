package com.yk.brand.web.controller.admin.board.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.yk.brand.entity.Board;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.web.controller.admin.board.dto.businessCategory.ProcessContentDTO;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.List;
import java.util.Set;

@Builder
@Getter @ToString
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class BoardSaveDto {

    @Schema(description = "메타 태그 - 타이틀", example = "기타 조세")
    private String metaTitle;

    @Schema(description = "메타 태그 - 설명", example = "기타 조세입니다.")
    private String metaDescription;

    @Schema(description = "메타 태그 - 키워드", example = "기타 조세, 국제 조세")
    private String metaKeywords;

    @Schema(description = "업무분야 seq", example = "1")
    public Long businessCategoryId;

    @NotEmpty(message = "게시글 제목을 입력해주세요")
    @Schema(description = "제목", example = "기타 조세")
    private String title;

    @Schema(description = "내용 - board TABLE", example = "기타 조세")
    public String content;

    @Schema(description = "설명", example = "기타 조세 처벌 수위...")
    private String description;

    private boolean pinned;

    @Setter
    @Size(min = 1, message = "내용을 입력하세요")
    @Schema(description = "게시판 상세")
    public Set<BoardContentDto> boardContents;

    @Schema(description = "상태(노출여부)" ,example = "ENABLED")
    private UseStatus status;

    /* 업무분야는 담당 변호사를 지정하지 않음 -> 연관 변호사 노출 */
//    @NotEmpty(message = "구성원을 선택하세요")
    @Schema(description = "담당 변호사", example = "[1,2,3]")
    public List<Long> lawyerIds;

//    @NotEmpty(message = "업무분야 목록을 선택하세요")
    @Schema(description = "관련 업무분야", example = "[1,2,3]")
    public List<Long> businessCategoryIds;

    @Schema(description = "해시태그", example = "[\"집\", \"가고\", \"싶어요\"]")
    public List<String> hashTags;

    @Schema(description = "센터 seq", example = "1")
    public Long centerSeq;

    @Schema(description = "업무 프로세스")
    public List<ProcessContentDTO> process;

    @Schema(description = "서브 타이틀")
    public String subTitle;

    @Schema(description = "게시판 서브타입")
    public Long subType;

    @Schema(description = "게시판 타입")
    public CommonGroupType type;

    @Schema(description = "결과")
    public String result;

    @Schema(description = "분사무소")
    public Long branchInformation;

    @Schema(description = "판결문 id")
    public String engId;

    @JsonIgnore
    public Board toEntity() {
        Board board = Board.builder()
                .title(title)
                .subTitle(subTitle)
                .description(description)
                .metaTitle(metaTitle)
                .content(content)
                .metaDescription(metaDescription)
                .metaKeywords(metaKeywords)
                .type(type != null ? type : CommonGroupType.BUSINESS_CATEGORY)
                .status(UseStatus.ENABLED)
                .centerSeq(centerSeq)
                .pinned(pinned)
                .status(status != null ? status : UseStatus.ENABLED)
                .result(result)
                .type(type)
                .engId(engId)
                .build();

        if (boardContents != null) {
            boardContents.stream()
                    .map(BoardContentDto::toEntity)
                    .forEach(board::addContent);
        }

        return board;
    }

}
