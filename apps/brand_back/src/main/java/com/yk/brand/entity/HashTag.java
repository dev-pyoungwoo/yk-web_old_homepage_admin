package com.yk.brand.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Builder @Getter
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class HashTag {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String keyword;

    public HashTag(String keyword) {
        this.keyword = keyword;
    }
}
