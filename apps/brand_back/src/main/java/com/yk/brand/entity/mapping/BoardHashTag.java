package com.yk.brand.entity.mapping;

import com.yk.brand.entity.Board;
import com.yk.brand.entity.HashTag;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Builder
@Getter
@ToString(callSuper = true)
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class BoardHashTag {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Setter
    @ManyToOne
    @JoinColumn(name = "board_seq")
    private Board board;

    @ManyToOne
    @JoinColumn(name = "hash_tag_seq")
    private HashTag hashTag;
}
