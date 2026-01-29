package com.yk.brand.entity.mapping;


import com.yk.brand.entity.CenterInformation;
import com.yk.brand.entity.Lawyer;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Builder
@Getter
@ToString(callSuper = true, exclude = "lawyer")
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LawyerCenterMapping {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private Lawyer lawyer;

    @ManyToOne
    private CenterInformation centerInformation;

    @Setter
    private Long orderNumber;
}
