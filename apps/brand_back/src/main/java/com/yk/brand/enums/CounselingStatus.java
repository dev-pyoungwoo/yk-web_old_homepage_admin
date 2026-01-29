package com.yk.brand.enums;

public enum CounselingStatus {
    PENDING("대기중"),        // 대기중
    RESERVED("예약완료"),       // 예약완료
    CANCELED("예약취소"),       // 예약취소
    COMPLETED("상담완료"),      // 상담완료
    NO_RESPONSE("부재중");     // 부재중

    private String description;

    CounselingStatus(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }

    }
