# 구 홈페이지 어드민

## 디렉터리 구조
```
old-homepage-admin/
├─ apps/
│  ├─ brand_back   # 어드민 백엔드
│  ├─ brand_admin  # 어드민 프론트
├─ env            # 로컬 환경 변수
├─ env.prod       # 운영 환경 변수
├─ scripts/
│  ├─ build-project.sh
│  ├─ start-all.sh
│  ├─ stop-all.sh
│  ├─ start-backend.sh
│  ├─ start-console.sh
│  ├─ stop-backend.sh
│  └─ stop-console.sh
└─ README.md
```

env 파일에서 DB 접속 정보를 로컬 DB 기준으로 설정합니다.
```
# env (로컬)
export DB_URL=""
export DB_USERNAME=""
export DB_PASSWORD=""
```

최상단에서 `. ./env` or `. ./env.prod`를 실행합니다.

scripts 폴더로 들어가 build-project를 실행합니다.
```
cd scripts
build-project
```

JDK 21버전 설치.
```
sudo apt update
sudo apt install -y openjdk-21-jdk
```

그 후, 각각의 쉘들을 실행합니다.
```
start-all

start-backend
start-console
```
