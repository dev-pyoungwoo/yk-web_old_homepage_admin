package com.yk.brand.enums;

/**
 * 센터 구분을 위한 ENUM 파일 입니다.
 */
public enum Center {

    ALL_CENTERS("전체"),
    BRAND("YK브랜드사이트"),
    CRIMINAL("YK형사센터"),
    SEXUAL_CRIMES("YK성범죄센터"),
    DIVORCE("YK이혼센터"),
    DRUG_CRIMES("YK마약센터"),
    MEDICAL_LAW("YK의료센터"),
    INHERITANCE_LAW("YK상속센터"),
    TRAFFIC_LAW("YK교통센터"),
    CORPORATE_LAW("YK기업센터"),
    REAL_ESTATE_CONSTRUCTION_LAW("YK부동산건설센터"),
    LABOR_LAW("YK노동센터"),
    NATIONAL_LAW("YK국방법무센터"),
    DISCOVERY("YK디스커버리센터"),
    CIVIL_ADMINISTRATIVE_LAW("YK민사·행정센터"),
    SCHOOL_VIOLENCE("YK학교폭력센터"),
    SERIOUS_ACCIDENTS("YK중대재해센터"),
    CHINESE_LAW_SUPPORT("YK중국인법률지원센터"),
    MARITIME_LAW("YK해양법무센터"),
    ELECTION_LAW("YK선거법센터"),
    POLICE_LAW("YK경찰센터"),
    CORPORATE_REHABILITATION("YK회생센터");

    private final String description;

    Center(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }

}
