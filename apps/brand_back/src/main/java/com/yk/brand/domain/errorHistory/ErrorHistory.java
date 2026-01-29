package com.yk.brand.domain.errorHistory;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Comment;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;

@Entity
@Builder
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor @ToString
@EntityListeners(AuditingEntityListener.class)
public class ErrorHistory {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String ip;
    private String userAgent;
    private String url;
    private String message;

    @CreatedDate
    @Column(updatable = false)
    @Comment("등록일")
    private LocalDate createdAt;

    public String getMessage() {

        if( message.length() > 100 ) {
            return message.substring(0, 100);
        }

        return message;
    }
}
