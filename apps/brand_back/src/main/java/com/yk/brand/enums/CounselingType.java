package com.yk.brand.enums;

public enum CounselingType {
        PHONE("전화"),
        VIDEO("화상"),
        IN_PERSON("방문"),
        PREMIUM("프리미엄"),
        REALTIME("실시간"),
        SIMPLE("간편"),
        RESERVATION("예약"),
        BANNER("배너");

        private final String description;

        // 생성자
        CounselingType(String description) {
                this.description = description;
        }

        // 설명 반환 메서드
        public String getDescription() {
                return description;
        }

}
