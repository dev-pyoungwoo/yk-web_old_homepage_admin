package com.yk.brand.app.board;

import com.yk.brand.app.board.repository.BoardRepository;
import com.yk.brand.entity.Board;
import com.yk.brand.entity.mapping.BoardContent;
import com.yk.brand.enums.CommonGroupType;
import com.yk.brand.enums.UseStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;

@Service
@Transactional
@RequiredArgsConstructor
public class MediaNewsService {

    private final BoardRepository boardRepository;

    public <T> Map<String, Object> findOnePrevAndNextGet(String resultKeyName, Long id, CommonGroupType type, Function<Board, T> returnDto) {

        Map<String, Object> result = new HashMap<>();

        Board findBoard = boardRepository.findFetchByIdAndTypeAndStatus(id, type, UseStatus.ENABLED)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 게시글입니다."));

        findBoard.increaseHit();

        LocalDateTime publishedAt = findBoard.getPublishedAt();

        // 이전글
        boardRepository.findFirstByPublishedAtLessThanAndTypeAndStatusOrderByPublishedAtDescIdDesc(publishedAt, type, UseStatus.ENABLED)
                .ifPresent(board -> result.put("prev", returnDto.apply(board)));

        // 다음글
        boardRepository.findFirstByPublishedAtGreaterThanAndTypeAndStatusOrderByPublishedAtAscIdAsc(publishedAt, type, UseStatus.ENABLED)
                .ifPresent(board -> result.put("next", returnDto.apply(board)));

        // result spec
        result.put(resultKeyName, returnDto.apply(findBoard));
        return result;
    }

    /* 언론보도 -> 기사 작성일 LocalDateTime 추출함수 */
    public LocalDateTime extractPublishedDateAsCreatedAt(Set<BoardContent> boardContents) {
        return boardContents.stream()
                .filter(content -> "PUBLISHED_DATE".equals(content.getKey()))
                .map(BoardContent::getValue)
                .map(value -> {
                    try {
                        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy.MM.dd");
                        LocalDate date = LocalDate.parse(value, formatter);
                        return date.atTime(LocalTime.now()); // 현재 시간의 시분초 사용
                    } catch (Exception e) {
                        return null; // 파싱 실패 시 null 반환
                    }
                })
                .findFirst()
                .orElse(null);
    }

}
