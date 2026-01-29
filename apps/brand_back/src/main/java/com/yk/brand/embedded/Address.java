package com.yk.brand.embedded;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Embeddable
public class Address {
    @Comment("우편번호")
    private String zipcode;

    @Column(length = 300)
    @Comment("주소")
    private String address;

    @Column(length = 300)
    @Comment("상세 주소")
    private String addressDetail;
}
