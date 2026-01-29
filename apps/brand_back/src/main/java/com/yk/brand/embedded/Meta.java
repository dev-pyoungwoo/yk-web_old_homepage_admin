package com.yk.brand.embedded;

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
public class Meta {
    @Comment("seo-meta name")
    private String name;

    @Comment("meta-property")
    private String property;

    @Comment("meta-content")
    private String content;
}
