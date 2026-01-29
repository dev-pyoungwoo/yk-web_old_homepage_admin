package com.yk.brand.entity.mapping;

import com.yk.brand.entity.Board;
import com.yk.brand.entity.Lawyer;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Builder
@Getter
@ToString(callSuper = true)
@AllArgsConstructor @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LawyerCase {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "lawyer_seq")
    private Lawyer lawyer;

    @ManyToOne
    @JoinColumn(name = "board_seq")
    private Board board;
}
