package com.yk.brand.app.counseling.pagecounseling.repository;

import com.yk.brand.entity.Counseling;
import com.yk.brand.web.controller.admin.board.dto.BoardListResultDto;
import com.yk.brand.web.controller.admin.counseling.dto.CounselingResponseDTO;
import com.yk.brand.web.controller.admin.counseling.dto.search.CounselingCondition;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface PageCounselingRepositoryCustom {

    Page<CounselingResponseDTO> findAllByTypeAsDto(Pageable pageable, CounselingCondition condition);
}
