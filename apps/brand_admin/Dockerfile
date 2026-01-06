## 1. 스테이지 1: 빌드 단계
#FROM node:22 AS builder
#
## 작업 디렉터리 생성
#WORKDIR /app
#
## package.json과 package-lock.json 복사
#COPY package*.json ./
#
## 프로덕션 모드 설치
#RUN npm install
#
## 애플리케이션 빌드
#COPY . .
#RUN npm run build
#
## 2. 스테이지 2: 배포 단계
#FROM nginx:alpine
#
## nginx.conf 파일 복사 (필요할 경우 수정)
#COPY nginx.conf /etc/nginx/nginx.conf
#
## 빌드된 파일들을 NGINX의 기본 정적 파일 디렉터리로 복사
#COPY --from=builder /app/.next /usr/share/nginx/html
#
## NGINX 컨테이너 포트 노출
#EXPOSE 80
#
## NGINX 실행
#CMD ["nginx", "-g", "daemon off;"]

# 베이스 이미지 선택
FROM node:22

# 작업 디렉토리 설정
WORKDIR /app

RUN apt-get update && apt-get install -y libvips

COPY package.json package-lock.json ./

# 의존성 설치
RUN npm install --platform=linux --arch=x64 sharp #--production

# 앱 소스 코드 복사
COPY . .

RUN npm run build

# 컨테이너가 노출할 포트
EXPOSE 3000

# 컨테이너에서 실행할 명령어 설정
#CMD ["node", "server.js"]
#CMD ["npm", "start"]
#CMD ["next", "dev", "--turbopack"]
CMD ["npm", "start"]

