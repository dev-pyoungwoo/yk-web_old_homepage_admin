package com.yk.brand.app.hash_tag;

import com.yk.brand.entity.HashTag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Transactional(readOnly = true)
public interface HashTagRepository extends JpaRepository<HashTag, Long> {

    Optional<HashTag> findByKeyword(String keyword);

    List<HashTag> findByKeywordIn(Collection<String> keywords);
}
