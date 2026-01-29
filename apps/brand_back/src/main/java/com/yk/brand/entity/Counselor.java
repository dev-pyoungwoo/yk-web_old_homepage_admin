package com.yk.brand.entity;

import com.yk.brand.app.api.naver_works.core.NaverWorksType;
import com.yk.brand.app.counselor.CounselorService;
import com.yk.brand.app.counselor.SaveCounselor;
import com.yk.brand.common.entity.BaseEntity;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

@Entity
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Counselor extends BaseEntity {
  @Comment("이름")
  private String name;

  @Comment("휴대폰 번호")
  private String phone;

  @Comment("이메일")
  private String email;

  @Comment("본사 / 기획 구분")
  @Enumerated(value = EnumType.STRING)
  private NaverWorksType type;

  public void update(SaveCounselor saveCounselor) {
    this.name = saveCounselor.name();
    this.email = saveCounselor.email();
    this.phone = saveCounselor.phone();
    this.type = saveCounselor.type();
  }
}
