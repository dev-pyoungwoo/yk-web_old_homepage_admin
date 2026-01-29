# 프로젝트 구성

## ✅ Backend 폴더 구조
```plaintext
brand/                         [ Root ]
├─ app/                        [ 서비스 ]
│  ├─ ...services              ( Service 파일들 )
│
├─ common/                     [ 공통 패키지 ]
│  ├─ entity/                  [ Share Entity ]
│  ├─ repository/              [ Share Repository ]
│  ├─ service/                 [ Share Service ]
│  └─ util/                    [ Share Utils ]
│
├─ embedded/                   [ JPA Embedded 파일 및 DTO ]
│
├─ entity/                     [ Entity ]
│  ├─ mapping/                 [ N:M (다대다) Entity ]
│  └─ ...entity                ( Entity 파일들 )
│
├─ enums/                      [ Share Enum ]
│
├─ exception/                  [ Share Exception 객체 ]
│
└─ web/                        [ Web Controller ]
├─ config/                     [ Web 설정 ]
├─ controller/                 [ Controller 목록 ] - ex) 도메인 아키텍처 레이어
│  ├─ admin/                   [ 관리자 ] - ex) /v1/admin
│  │  ├─ center/               [ 연관관계 없는 1depth ] - ex) /v1/admin/center
│  │  │  └─ banner/            [ 1depth 하위 2depth ] - ex) /v1/admin/center/banner
│  │  │  └─ board/             [ 1depth 하위 2depth ] - ex) /v1/admin/center/board
│  │ 
│  └─ api/                     [ Api 컨트롤러 ] ( 프론트 - api )
│
├─ exception/                  [ Web Exception ]
└─ utils/                      [ Web Utils ]
```

## ✅ Common Code 규칙
```plaintext
├─ 업무분야 [ BUSINESS_CATEGORY - Root ]
│   ├─ 업무분야1 [ BUSINESS_CATEGORY_1 - 1Depth ]
│   │   ├─ 업무분야1_1 [ BUSINESS_CATEGORY_2 - 2Depth ]
│   │   └─ 업무분야1_2 [ BUSINESS_CATEGORY_2 - 2Depth ]
│   │
│   ├─ 업무분야2 [ BUSINESS_CATEGORY_1 - 1Depth ]
│   │   ├─ 업무분야2_1 [ BUSINESS_CATEGORY_2 - 2Depth ]
│   │   └─ 업무분야2_2 [ BUSINESS_CATEGORY_2 - 2Depth ]
│   │
│   └─ 업무분야3 [ BUSINESS_CATEGORY_1 - 1Depth ]
│       ├─ 업무분야3_1 [ BUSINESS_CATEGORY_2 - 2Depth ]
│       └─ 업무분야3_2 [ BUSINESS_CATEGORY_2 - 2Depth ]
│
├─ 업무사례 [ BUSINESS_CASE ]
│   ├─ 업무사례1 [ BUSINESS_CASE_1 - 1Depth ]
│   │   ├─ 업무사례1_1 [ BUSINESS_CASE_2 - 2Depth ]
│   │   └─ 업무사례1_2 [ BUSINESS_CASE_2 - 2Depth ]
│   │
│   ├─ 업무사례2 [ BUSINESS_CASE_1 - 1Depth ]
│   │   ├─ 업무사례2_1 [ BUSINESS_CASE_2 - 2Depth ]
│   │   └─ 업무사례2_2 [ BUSINESS_CASE_2 - 2Depth ]
│   │
│   └─ 업무사례3 [ BUSINESS_CASE_1 - 1Depth ]
│       ├─ 업무사례3_1 [ BUSINESS_CASE_2 - 2Depth ]
│       └─ 업무사례3_2 [ BUSINESS_CASE_2 - 2Depth ]
```