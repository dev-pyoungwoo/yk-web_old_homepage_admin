package com.yk.brand.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum BoardProcessStep {
    WAITING("예정"),
    IN_PROGRESS("진행중"),
    COMPLETED("종료");

    private final String label;
}
