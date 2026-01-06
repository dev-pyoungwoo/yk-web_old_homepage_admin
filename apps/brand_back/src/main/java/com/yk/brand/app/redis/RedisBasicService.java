package com.yk.brand.app.redis;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.Set;

@RequiredArgsConstructor
@Service
public class RedisBasicService {
    private final StringRedisTemplate srt;              // 문자열 기반
    private final RedisTemplate<String, Object> rt;     // JSON 직렬화(앞서 설정한 GenericJackson2JsonRedisSerializer)

    // 1) 문자열 set/get + TTL
    public void setStr(String key, String value, Duration ttl) {
        srt.opsForValue().set(key, value, ttl);
    }
    public String getStr(String key) {
        return srt.opsForValue().get(key);
    }

    // 2) 해시(Hash) - 객체 필드 저장할 때 유용
    public void putUserHash(String userId, Map<String, String> fields, Duration ttl) {
        String k = "user:" + userId;
        srt.opsForHash().putAll(k, fields);
        srt.expire(k, ttl);
    }
    public Map<Object, Object> getUserHash(String userId) {
        return srt.opsForHash().entries("user:" + userId);
    }

    // 3) ZSet (랭킹)
    public void addScore(String boardId, String member, double score) {
        srt.opsForZSet().add("rank:" + boardId, member, score);
    }
    public Set<String> topN(String boardId, long n) {
        return srt.opsForZSet().reverseRange("rank:" + boardId, 0, n - 1);
    }

    // 4) List (간단 큐)
    public void pushJob(String queue, String payload) {
        srt.opsForList().leftPush("q:" + queue, payload);
    }
    public String popJob(String queue) {
        return srt.opsForList().rightPop("q:" + queue);
    }
}
