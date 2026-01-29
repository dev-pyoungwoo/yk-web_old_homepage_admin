package com.yk.brand.entity.mapping;

import com.yk.brand.common.entity.CommonCode;
import com.yk.brand.entity.Board;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Builder
@Getter
@ToString(callSuper = true)
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class BoardBusinessCategory {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "business_category_seq")
    private CommonCode businessCategory;

    @ManyToOne
    @JoinColumn(name = "board_seq")
    private Board board;

    public BoardBusinessCategory toEntity() {
        return BoardBusinessCategory.builder()
                .businessCategory(businessCategory)
                .board(board)
                .build();
    }
}
