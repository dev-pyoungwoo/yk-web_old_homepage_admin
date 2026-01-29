package com.yk.brand.app.api.naver_works.core;


import java.util.HashMap;
import java.util.Map;

public class NaverWorksRegistryService {

    private final Map<NaverWorksType, NaverWorksApiConfig> registry = new HashMap<>();

    public void add(NaverWorksType type, NaverWorksApiConfig config) {
        if(registry.containsKey(type)) throw new IllegalStateException("이미 등록되어있어서 등록 불가능 합니다.");
        registry.put(type, config);
    }

    public NaverWorksApiConfig get(NaverWorksType type) {
        return registry.get(type);
    }

    public NaverWorksApiConfig remove(NaverWorksType type) {
        return registry.remove(type);
    }
}
