package com.yk.brand.enums;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum BoardProcessStep {
    WAITING("예정"),
    IN_PROGRESS("진행중"),
    COMPLETED("종료");

    private final String label;

    public String getCode() {
        return this.name();
    }
}
