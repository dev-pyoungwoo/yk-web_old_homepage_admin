package com.yk.brand.app.board.repository;

import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.entity.Board;
import com.yk.brand.entity.HashTag;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import com.yk.brand.web.controller.admin.board.dto.BoardListResultDto;
import com.yk.brand.web.controller.admin.board.dto.search.BoardBusinessCondition;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface BoardRepositoryCustom {

    Page<BoardListResultDto> findAllByTypeAsDto(CommonGroupType type, Pageable pageable, BoardBusinessCondition condition);

    /** 게시글 검색 */
    Page<Board> findSearchContentAll(CommonGroupType type, UseStatus status, Pageable pageable, String keyword, HashTag hashTag, CommonCode subType, List<Long> boardIds, Long businessCategory);

    /* 차액가맹금 전용 */
    Page<Board> findSearchContentAll(CommonGroupType type, UseStatus status, Pageable pageable, String keyword, HashTag hashTag, List<Long> boardIds, Long businessCategory);

}
