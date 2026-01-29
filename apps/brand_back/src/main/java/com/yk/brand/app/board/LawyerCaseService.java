package com.yk.brand.app.board;

import com.yk.brand.app.board.repository.LawyerCaseRepository;
import com.yk.brand.entity.mapping.LawyerCase;
import com.yk.brand.enums.UseStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class LawyerCaseService {

    private final LawyerCaseRepository lawyerCaseRepository;

    /**
     * 변호사 관련 게시글 seq 추출
     * @param keyword :: 검색 키워드
     * @return        :: 키워드로 검색된 변호사들의 관련 게시글 SEQ LIST RETURN
     */
    public List<Long> findBoardIdsByLawyerName(String keyword) {
        List<LawyerCase> cases = lawyerCaseRepository.findBoardIdsByLawyerName(keyword, UseStatus.ENABLED);

        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
        return cases.stream()
                .filter(LawyerCase -> LawyerCase.getLawyer().isActive(now))
                .map(LawyerCase -> LawyerCase.getBoard().getId())
                .toList();
    }
}
