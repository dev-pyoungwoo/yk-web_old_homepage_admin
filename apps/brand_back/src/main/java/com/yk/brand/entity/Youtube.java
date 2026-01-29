package com.yk.brand.entity;

import com.yk.brand.common.entity.BaseEntity;
import jakarta.persistence.Entity;

import jakarta.persistence.Lob;
import lombok.*;

@Entity
@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Youtube extends BaseEntity {
    @Lob private String pinned;
    @Lob private String mainRaw;
    @Lob private String subRaw;
    @Lob private String subRaw1;
    @Lob private String subRaw2;

    public void update(String mainRaw, String subRaw, String subRaw1, String subRaw2, String pinned) {
        this.pinned = pinned;
        this.mainRaw = mainRaw;
        this.subRaw = subRaw;
        this.subRaw1 = subRaw1;
        this.subRaw2 = subRaw2;
    }
}

