package com.yk.brand.common.entity;

import jakarta.persistence.*;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;
import org.hibernate.annotations.Comment;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Getter
@ToString
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
@EqualsAndHashCode(of = "id")
public class BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Comment("순번 (Primary Key)")
    @Column(name = "seq")
    private Long id;

    @CreatedDate
    @Column(updatable = false)
    @Comment("등록일")
    private LocalDateTime createdAt;

    @CreatedBy
    @Comment("등록자")
    @Column(nullable = false)
    private Long createId;

    @LastModifiedDate
    @Comment("수정일")
    private LocalDateTime updatedAt;

    @LastModifiedBy
    @Comment("수정자")
    @Column(nullable = false)
    private Long updateId;
}
