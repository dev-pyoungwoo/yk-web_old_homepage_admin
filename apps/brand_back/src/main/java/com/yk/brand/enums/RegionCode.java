package com.yk.brand.enums;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public enum RegionCode {

    SEOUL("서울"),
    INCHEON("인천"),
    DAEJEON("대전"),
    GWANGJU("광주"),
    DAEGU("대구"),
    BUSAN("부산"),
    ULSAN("울산"),
    BUCHEON("부천"),
    JEJU("제주"),
    GYEONGGI_SOUTH("경기 남부"),
    GYEONGGI_NORTH("경기 북부"),
    GANGWON("강원"),
    CHUNGBUK("충북"),
    JEONBUK("전북"),
    GYEONGBUK("경북"),
    CHUNGNAM("충남"),
    GYEONGNAM("경남"),
    JEONNAM("전남");

    private final String regionCode;

    RegionCode(String regionCode) {
        this.regionCode = regionCode;
    }

    public String getRegionCode() {
        return regionCode;
    }

    // string 으로 ENUM 찾기
    public static RegionCode fromString(String regionCode) {
        return java.util.Arrays.stream(values())
                .filter(code -> code.regionCode.equals(regionCode))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("찾을 수 없는 지역입니다: " + regionCode));
    }

    // 그룹 초기화
    private static final Map<String, List<RegionCode>> REGION_GROUP_MAP = initializeRegionGroupMap();
    private static Map<String, List<RegionCode>> initializeRegionGroupMap() {
        Map<String, List<RegionCode>> map = new LinkedHashMap<>();
        map.put("서울", List.of(RegionCode.SEOUL));
        map.put("인천/경기도", List.of(
                RegionCode.INCHEON,
                RegionCode.BUCHEON,
                RegionCode.GYEONGGI_SOUTH,
                RegionCode.GYEONGGI_NORTH
        ));
        map.put("강원도", List.of(RegionCode.GANGWON));
        map.put("대전/충청도", List.of(
                RegionCode.DAEJEON,
                RegionCode.CHUNGBUK,
                RegionCode.CHUNGNAM
        ));
        map.put("광주/전라도", List.of(
                RegionCode.GWANGJU,
                RegionCode.JEONNAM,
                RegionCode.JEONBUK
        ));
        map.put("대구/부산/울산/경상도", List.of(
                RegionCode.DAEGU,
                RegionCode.BUSAN,
                RegionCode.ULSAN,
                RegionCode.GYEONGBUK,
                RegionCode.GYEONGNAM
        ));
        map.put("제주도", List.of(RegionCode.JEJU));
        return Map.copyOf(map); // 불변 Map
    }

    // RegionCode 데이터로 Group Key 찾기
    public static String getRegionGroupKey(RegionCode regionCode) {
        return REGION_GROUP_MAP.entrySet().stream()
                .filter(entry -> entry.getValue().contains(regionCode))
                .map(Map.Entry::getKey)
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("해당하는 그룹을 찾을 수 없습니다: " + regionCode));
    }
}