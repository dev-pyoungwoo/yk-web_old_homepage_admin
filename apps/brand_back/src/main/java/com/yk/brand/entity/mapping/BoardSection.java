package com.yk.brand.entity.mapping;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Builder @Getter
@ToString( callSuper = true)
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class BoardSection {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String title;
    @Lob private String content;
    @Lob private String contentHtml;

    @Setter
    @ManyToOne
    @JoinColumn(name = "board_content_seq")
    private BoardContent boardContent;
}
