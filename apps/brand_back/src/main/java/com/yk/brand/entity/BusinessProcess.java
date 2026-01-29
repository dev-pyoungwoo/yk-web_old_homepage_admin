package com.yk.brand.entity;

import com.yk.brand.common.entity.BaseEntity;
import com.yk.brand.enums.BusinessProcessType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.*;

@Entity
@Builder
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString(callSuper = true)
public class BusinessProcess extends BaseEntity {
    @Column(name = "business_category_seq")
    private Long businessId;
    private String title;
    private String content;

    private String type;
}
