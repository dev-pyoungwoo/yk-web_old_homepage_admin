package com.yk.brand.enums;

public enum CounselingPageType {
    COUNSELING_PAGE("페이지별 상담"), //페이지별 상담 코드 용
    QUICK("퀵 메뉴 상담"); //퀵메뉴 상담
//  COUNSELING_PERSON("1대1 상담"), //1대1 문의
//  COUNSELING_REQUEST("상담신청"); //상담 신청

  private String description;

  CounselingPageType(String description) {
    this.description = description;
  }

  public String getDescription() {
    return description;
  }

}
