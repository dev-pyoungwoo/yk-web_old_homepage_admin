package com.yk.brand.entity.mapping;

import com.yk.brand.entity.Board;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Builder @Getter
@ToString(exclude = {"board"})
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EqualsAndHashCode(of = {"board", "key", "value"})
public class BoardContent {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Setter
    @Column(name = "key_name")
    private String key;
    @Lob private String value;

    @Setter
    @ManyToOne
    @JoinColumn(name = "board_seq")
    private Board board;
}
