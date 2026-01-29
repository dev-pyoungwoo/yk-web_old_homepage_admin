package com.yk.brand.entity.mapping;

import com.yk.brand.entity.HashTag;
import com.yk.brand.entity.Lawyer;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Builder
@Getter
@ToString(callSuper = true)
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LawyerHashTag {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "lawyer_seq")
    private Lawyer lawyer;

    @ManyToOne
    @JoinColumn(name = "hash_tag_seq")
    private HashTag hashTag;
}
