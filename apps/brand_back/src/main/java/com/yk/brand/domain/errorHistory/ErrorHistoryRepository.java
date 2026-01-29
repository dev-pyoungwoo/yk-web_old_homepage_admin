package com.yk.brand.domain.errorHistory;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.repository.Repository;

import java.util.Optional;

public interface ErrorHistoryRepository extends Repository<ErrorHistory, Long> {

    ErrorHistory findFirstByUrlAndMessageOrderByIdDesc(String url, String message);
    Optional<ErrorHistory> save(ErrorHistory errorHistory);

    Slice<ErrorHistory> findAllBy(Pageable pageable);
}
