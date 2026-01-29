package com.yk.brand.app.counseling.pagecounseling.repository;

import com.yk.brand.entity.Counseling;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.CounselingPageType;
import com.yk.brand.web.controller.admin.board.dto.BoardListResultDto;
import com.yk.brand.web.controller.admin.board.dto.search.BoardBusinessCondition;
import com.yk.brand.web.controller.admin.counseling.dto.search.CounselingCondition;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Transactional
public interface PageCounselingRepository extends JpaRepository<Counseling, Long>, PageCounselingRepositoryCustom {

  List<Counseling> findByCounselingPageType(CounselingPageType counselingPageType);

}
