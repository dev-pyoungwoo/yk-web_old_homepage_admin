package com.yk.brand.app.hash_tag;

import com.yk.brand.entity.HashTag;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class HashTagService {
    private final HashTagRepository hashTagRepository;


    public HashTag addHashTag(String hashTagKeyword) {
        return hashTagRepository.findByKeyword(hashTagKeyword)
                .orElseGet(() -> hashTagRepository.save(new HashTag(hashTagKeyword)));
    }

    public List<HashTag> getMergeHashTag(List<String> hashTagKeywordList) {
        return hashTagKeywordList.stream()
                .map(this::addHashTag)
                .toList();
    }

    /**
     * 해시태그 일괄 조회(없는 데이터 일괄 등록)
     * @param hashTagKeywords :: 조회 / 저장 키워드
     * @return                :: List<HashTag>
     */
    @Transactional
    public List<HashTag> addHashTags(List<String> hashTagKeywords) {
        // 1. DB 에서 존재하는 태그 조회
        List<HashTag> existingTags = hashTagRepository.findByKeywordIn((hashTagKeywords));
        Set<String> existingKeywords = existingTags.stream()
                .map(HashTag::getKeyword)
                .collect(Collectors.toSet());

        // 2. 없는 태그만 생성
        List<HashTag> newTags = hashTagKeywords.stream()
                .filter(keyword -> !existingKeywords.contains(keyword))
                .map(HashTag::new)
                .toList();

        if (!newTags.isEmpty()) {
            hashTagRepository.saveAll(newTags);
        }

        // 3. 기존 + 신규 합쳐서 반환
        List<HashTag> allTags = new ArrayList<>(existingTags);
        allTags.addAll(newTags);
        return allTags;
    }


    public HashTag getHashTag(String keyword) {
        return hashTagRepository.findByKeyword(keyword).orElse(null);
    }
}
