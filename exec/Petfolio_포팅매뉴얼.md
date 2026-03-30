# Petfolio 포팅 매뉴얼

> **작성일**: 2026-03-25  
> **프로젝트**: S14P21A608 — Petfolio

---

## 목차

1. [프로젝트 개요](#1-프로젝트-개요)
2. [기술 스택](#2-기술-스택)
3. [시스템 아키텍처](#3-시스템-아키텍처)
4. [사전 요구사항](#4-사전-요구사항)
5. [환경 변수 설정](#5-환경-변수-설정)
6. [백엔드 배포 (petfolio-be)](#6-백엔드-배포-petfolio-be)
7. [프론트엔드 배포 (petfolio-fe)](#7-프론트엔드-배포-petfolio-fe)
8. [AI 서버 배포 (petfolio-ai)](#8-ai-서버-배포-petfolio-ai)
9. [GPU 워커 배포 (petfolio-gpu)](#9-gpu-워커-배포-petfolio-gpu)
10. [CI/CD 파이프라인 (Jenkins)](#10-cicd-파이프라인-jenkins)
11. [Nginx 리버스 프록시 설정](#11-nginx-리버스-프록시-설정)
12. [로컬 개발 환경 설정](#12-로컬-개발-환경-설정)
13. [외부 서비스 연동](#13-외부-서비스-연동)

---

## 1. 프로젝트 개요

**Petfolio**는 반려동물 전용 금융 서비스 플랫폼입니다.  
SSAFY 금융 API 기반으로 펫카드, 거래 내역, 소모품 관리 기능을 제공하며, AI 서버로 반려동물 소비 분석 및 스티커 이미지 생성 기능을 지원합니다.

| 항목 | 내용 |
|------|------|
| 서비스 URL | `https://j14a608.p.ssafy.io` |
| 백엔드 포트 | `8081` (컨테이너 내부: `8080`) |
| 프론트엔드 포트 | `3000` |
| AI 서버 포트 | `8000` (Nginx 경로: `/ai`) |
| GPU 워커 | 폴링 방식 (HTTP 포트 없음) |
| Swagger UI | `/api/swagger` |

---

## 2. 기술 스택

### 백엔드 (`petfolio-be`)

| 항목 | 내용 |
|------|------|
| Language | Java 17 |
| Framework | Spring Boot 3.5.11 |
| Build Tool | Gradle 8 |
| ORM | Spring Data JPA |
| Database | MySQL 8 |
| Cache | Redis (alpine) |
| 인증 | JWT (jjwt 0.11.5) + Google OAuth2 |
| 파일 저장 | AWS S3 (spring-cloud-aws 3.1.0) |
| 메일 | Gmail SMTP (SSL, 포트 465) |
| API 문서 | SpringDoc OpenAPI 2.8.5 |

### 프론트엔드 (`petfolio-fe`)

| 항목 | 내용 |
|------|------|
| Framework | Next.js 16.1.6 |
| Language | TypeScript 5 |
| Runtime | Node.js 20 (alpine) |
| 상태 관리 | TanStack Query v5 |
| CSS | Tailwind CSS v4 |
| API 모킹 | MSW v2 |

### AI 서버 (`petfolio-ai`)

| 항목 | 내용 |
|------|------|
| Language | Python 3.11 |
| Framework | FastAPI + Uvicorn |
| 벡터DB | ChromaDB |
| LLM | OpenAI API (`gpt-4o-mini`) |
| 임베딩 | `text-embedding-3-small` |
| 주요 기능 | `/ai/analyze`, `/ai/feedback` |

### GPU 워커 (`petfolio-gpu`)

| 항목 | 내용 |
|------|------|
| Language | Python |
| 주요 라이브러리 | PyTorch, Diffusers, Transformers |
| 이미지 생성 모델 | SDXL (`stabilityai/stable-diffusion-xl-base-1.0`) + LoRA (`StickersRedmond`) |
| 특징 추출 모델 | Qwen2.5-VL-3B-Instruct |
| 동작 방식 | Spring 서버에 주기적으로 폴링하여 스티커 생성 작업 처리 |
| 결과물 | 생성된 이미지를 AWS S3에 업로드 후 Spring에 완료 콜백 |

### 인프라

| 항목 | 내용 |
|------|------|
| 컨테이너 | Docker + Docker Compose |
| CI/CD | Jenkins |
| 웹 서버 | Nginx (리버스 프록시) |
| 클라우드 | AWS S3 |

---

## 3. 시스템 아키텍처

```
인터넷
  │
  ▼
Nginx (443/80)
  ├── /api/*   → Spring Boot (8081)
  │                ├── MySQL
  │                ├── Redis (6379)
  │                └── AWS S3
  ├── /ai/*    → FastAPI AI 서버 (8000)
  │                └── ChromaDB (8001)
  └── /*       → Next.js Frontend (3000)

GPU 워커 (petfolio-gpu)
  └── Spring Boot API 폴링 → 스티커 생성 → S3 업로드 → Spring 완료 콜백
```

---

## 4. 사전 요구사항

### 서버 환경

- **OS**: Ubuntu 20.04 LTS 이상
- **Docker**: 24.x 이상 / **Docker Compose**: v2.29.2 이상
- **Jenkins**: LTS
- **Nginx**: 1.18 이상
- **GPU 서버**: CUDA 지원 GPU (Diffusers/Torch 모델 실행용)

### 계정 및 외부 서비스 준비

- [ ] MySQL 8 인스턴스 (DB명: `petfolio`)
- [ ] Redis 인스턴스
- [ ] AWS IAM 계정 + S3 버킷 (`petfolio-wedes`)
- [ ] Google Cloud OAuth2 클라이언트
- [ ] Gmail 앱 비밀번호
- [ ] SSAFY 금융 API 키
- [ ] GMS(AI 서버용) API 키 및 Chat/Embedding URL

---

## 5. 환경 변수 설정

### 5.1 백엔드 `.env`

Jenkins가 배포 시 자동 생성합니다. 수동 배포 시 `petfolio-be/` 디렉토리에 생성합니다.

```dotenv
PORT=8081

# MySQL
DB_URL=jdbc:mysql://<DB_HOST>:3306/petfolio?serverTimezone=Asia/Seoul&characterEncoding=UTF-8
DB_USERNAME=<DB_USERNAME>
DB_PASSWORD=<DB_PASSWORD>

# AWS S3
AWS_ACCESS_KEY=<AWS_ACCESS_KEY>
AWS_SECRET_KEY=<AWS_SECRET_KEY>
AWS_REGION=ap-northeast-2
S3_BUCKET_NAME=petfolio-wedes

# Redis
REDIS_HOST=myredis
REDIS_PASSWORD=<REDIS_PASSWORD>

# JWT (Access: 30분 / Refresh: 14일)
JWT_SECRET=<256비트 이상>

# Gmail SMTP
MAIL_USERNAME=<Gmail>
MAIL_PASSWORD=<Gmail 앱 비밀번호>

# Google OAuth2
GOOGLE_CLIENT_ID=<Client ID>
GOOGLE_CLIENT_SECRET=<Client Secret>

# SSAFY API
SSAFY_API_KEY=<SSAFY API Key>
```

### 5.2 AI 서버 `.env`

Jenkins가 배포 시 자동 생성합니다. 수동 배포 시 `petfolio-ai/` 디렉토리에 생성합니다.

```dotenv
APP_ENV=production

# GMS (LLM 프록시)
GMS_API_KEY=<API_KEY>
GMS_CHAT_URL=<Chat Endpoint URL>
GMS_EMBEDDING_URL=<Embedding Endpoint URL>

# 모델
CHAT_MODEL=gpt-4o-mini
EMBEDDING_MODEL=text-embedding-3-small

# ChromaDB
CHROMA_MODE=server
CHROMA_HOST=chromadb
CHROMA_PORT=8000
CHROMA_COLLECTION=petcare_transactions
```

### 5.3 GPU 워커 환경 변수

GPU 서버에서 직접 환경 변수 또는 `.env`로 주입합니다.

```dotenv
# Spring 서버 연동
SPRING_BASE_URL=https://j14a608.p.ssafy.io
POLL_INTERVAL_SECONDS=3
REQUEST_TIMEOUT_SECONDS=10

# AWS S3
AWS_ACCESS_KEY=<AWS_ACCESS_KEY>
AWS_SECRET_KEY=<AWS_SECRET_KEY>
AWS_REGION=ap-northeast-2
S3_BUCKET_NAME=petfolio-wedes
S3_BASE_FOLDER=pets

# 모델 ID
QWEN_MODEL_ID=Qwen/Qwen2.5-VL-3B-Instruct
SDXL_MODEL_ID=stabilityai/stable-diffusion-xl-base-1.0
STICKER_LORA_ID=artificialguybr/StickersRedmond

# 이미지 생성 파라미터
BASE_IMAGE_SIZE=1024
NUM_INFERENCE_STEPS=30
GUIDANCE_SCALE=8.0
MAX_FEATURES=4
```

### 5.4 프론트엔드 환경 변수

Docker 빌드 시 `ARG`로 주입됩니다 (Jenkins 파이프라인 자동 설정).

```dotenv
NEXT_PUBLIC_API_URL=https://j14a608.p.ssafy.io
```

---

## 6. 백엔드 배포 (`petfolio-be`)

### 수동 배포

```bash
cd petfolio-be

# .env 파일 생성 (5.1 참고)

# Docker Compose 바이너리 다운로드 (없을 경우)
curl -SL https://github.com/docker/compose/releases/download/v2.29.2/docker-compose-linux-x86_64 -o docker-compose
chmod +x docker-compose

# 실행 (Spring Boot + Redis 포함)
./docker-compose up -d --build

# 확인
docker ps
docker logs -f petfolio-be-server
```

### Docker Compose 구성

| 서비스 | 컨테이너명 | 이미지 | 포트 |
|--------|-----------|--------|------|
| Spring Boot | `petfolio-be-server` | `spring-app:latest` | `8081:8080` |
| Redis | `be_redis` | `redis:alpine` | `6379:6379` |

- Redis 데이터는 `redis_data` 볼륨으로 영속화
- `be_net` 브릿지 네트워크로 내부 통신

### Spring 프로파일

| 프로파일 | 설명 |
|----------|------|
| `local` | ddl-auto: update, SQL 로그 활성 |
| `prod` | ddl-auto: create, 로그 최소화 |

> 운영 시 `SPRING_PROFILES_ACTIVE=prod` 자동 주입됩니다.

---

## 7. 프론트엔드 배포 (`petfolio-fe`)

### 수동 배포

```bash
cd petfolio-fe

# 이미지 빌드 (API URL 빌드 인자 주입)
docker build \
  --no-cache \
  --build-arg NEXT_PUBLIC_API_URL=https://j14a608.p.ssafy.io \
  -t front-app:1 .

# 컨테이너 실행
docker run -d \
  --name petfolio-fe \
  -p 3000:3000 \
  --restart unless-stopped \
  front-app:1

# Health Check
docker exec petfolio-fe wget -q --spider http://localhost:3000
```

> 주의: `NEXT_PUBLIC_API_URL`은 **빌드 시점**에 번들에 포함되므로, 반드시 `--build-arg`로 전달해야 합니다.

---

## 8. AI 서버 배포 (`petfolio-ai`)

FastAPI 서버 + ChromaDB를 Docker Compose로 함께 실행합니다.

```bash
cd petfolio-ai

# .env 파일 생성 (5.2 참고)

# Docker Compose 바이너리 다운로드
curl -SL https://github.com/docker/compose/releases/download/v2.29.2/docker-compose-linux-x86_64 -o docker-compose
chmod +x docker-compose

# 실행
./docker-compose up -d --build

# 확인
docker logs -f petfolio-ai-server
```

### Docker Compose 구성

| 서비스 | 컨테이너명 | 포트 | 역할 |
|--------|-----------|------|------|
| FastAPI | `petfolio-ai-server` | `8000:8000` | AI API 서버 |
| ChromaDB | `petfolio-chromadb` | `8001:8000` | 벡터 DB |

- ChromaDB 데이터는 `chroma-data` 볼륨으로 영속화
- `petfolio-network` 브릿지 네트워크로 내부 통신

### API 엔드포인트

| 경로 | 설명 |
|------|------|
| `GET /ai/health` | 헬스 체크 |
| `POST /ai/analyze` | 거래 내역 분석 |
| `POST /ai/feedback` | AI 피드백 |

---

## 9. GPU 워커 배포 (`petfolio-gpu`)

GPU 워커는 HTTP 서버가 아닌 **폴링 방식 워커 프로세스**입니다.  
Spring 서버의 `/api/v1/stickers/jobs/pending`을 주기적으로 폴링하여 스티커 이미지 생성 후 S3에 업로드합니다.

```bash
cd petfolio-gpu

# requirements 설치 (CUDA 환경 필요)
pip install -r requirements.txt

# 환경 변수 설정 (5.3 참고)
export SPRING_BASE_URL=https://j14a608.p.ssafy.io
export AWS_ACCESS_KEY=...
# (이하 생략)

# 워커 실행
python app/main.py
```

> **주의**: PyTorch, Diffusers, Qwen 모델은 GPU 없이도 실행 가능하지만, 실제 운영은 CUDA 지원 GPU 환경이 필요합니다.  
> 모델은 최초 실행 시 HuggingFace에서 자동 다운로드됩니다 (수 GB 용량).

---

## 10. CI/CD 파이프라인 (Jenkins)

### 브랜치 전략

| 브랜치 | 동작 |
|--------|------|
| `be/*` | 백엔드 Docker 빌드 테스트 |
| `develop-be` | 백엔드 빌드 + Docker Compose 배포 |
| `fe/*` (모든 브랜치) | 프론트엔드 Docker 이미지 빌드 |
| `develop-fe` | 프론트엔드 빌드 + 컨테이너 교체 + Health Check |
| `ai/*` | AI 서버 Docker 빌드 테스트 |
| `develop-ai` | AI 서버 빌드 + Docker Compose 배포 |

### Jenkins Credentials 등록 목록

Jenkins → **Manage Jenkins → Credentials**에서 아래 항목을 `Secret text`로 등록합니다.

**백엔드용**

| ID | 설명 |
|----|------|
| `DB_URL` | MySQL JDBC URL |
| `DB_USERNAME` | DB 사용자명 |
| `DB_PASSWORD` | DB 비밀번호 |
| `SSAFY_API_KEY` | SSAFY 금융 API 키 |
| `AWS_ACCESS_KEY` | AWS 액세스 키 |
| `AWS_SECRET_KEY` | AWS 시크릿 키 |
| `AWS_REGION` | AWS 리전 (`ap-northeast-2`) |
| `S3_BUCKET_NAME` | S3 버킷 이름 |
| `JWT_SECRET` | JWT 서명 시크릿 |
| `REDIS_PASSWORD` | Redis 비밀번호 |
| `MAIL_USERNAME` | Gmail 주소 |
| `MAIL_PASSWORD` | Gmail 앱 비밀번호 |
| `GOOGLE_CLIENT_ID` | Google OAuth2 Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth2 Client Secret |

**AI 서버용**

| ID | 설명 |
|----|------|
| `petcare-api-key` | GMS API 키 |
| `petcare-chat-url` | GMS Chat Endpoint URL |
| `petcare-embed-url` | GMS Embedding Endpoint URL |

---

## 11. Nginx 리버스 프록시 설정

```nginx
# /etc/nginx/conf.d/petfolio.conf

upstream nextjs_app   { server localhost:3000; }
upstream spring_app   { server localhost:8081; }
upstream ai_server    { server localhost:8000; }

server {
    listen 80;
    server_name j14a608.p.ssafy.io;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name j14a608.p.ssafy.io;

    ssl_certificate     /etc/letsencrypt/live/j14a608.p.ssafy.io/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/j14a608.p.ssafy.io/privkey.pem;

    gzip on;
    gzip_types text/plain text/css application/json application/javascript;

    # Spring Boot API
    location /api/ {
        proxy_pass http://spring_app;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # AI 서버 (/ai 경로)
    location /ai/ {
        proxy_pass http://ai_server/ai/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Next.js 정적 파일 캐싱
    location ~* ^/_next/static/ {
        proxy_pass http://nextjs_app;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        proxy_pass http://nextjs_app;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Next.js 앱
    location / {
        proxy_pass http://nextjs_app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 12. 로컬 개발 환경 설정

### 백엔드

```bash
# Redis 실행
docker run -d --name petfolio-redis -p 6379:6379 \
  redis:alpine redis-server --requirepass <REDIS_PASSWORD>

# 환경 변수 설정 후 실행 (profile: local)
# 필요 변수: LOCAL_DB_USER, LOCAL_DB_PASS, JWT_SECRET,
#            REDIS_PASSWORD, MAIL_USERNAME, MAIL_PASSWORD,
#            GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
#            AWS_ACCESS_KEY, AWS_SECRET_KEY, AWS_REGION, S3_BUCKET_NAME,
#            SSAFY_API_KEY

./gradlew bootRun
```

- 로컬 MySQL: `jdbc:mysql://localhost:3306/petfolio`
- OAuth2 리디렉션 URI (로컬): `http://localhost:5173/onboarding`, `http://localhost:5173/home`

### 프론트엔드

```bash
cd petfolio-fe
npm install

# .env.local 생성
echo "NEXT_PUBLIC_API_URL=http://localhost:8081" > .env.local

npm run dev
# → http://localhost:3000
```

### AI 서버

```bash
cd petfolio-ai
pip install -r requirements.txt

# .env 파일 생성 (5.2 참고, CHROMA_MODE=local 권장)
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

---

## 13. 외부 서비스 연동

### Google OAuth2

1. [Google Cloud Console](https://console.cloud.google.com/)에서 프로젝트 생성
2. OAuth 동의 화면 설정
3. **승인된 리디렉션 URI** 등록:
   - 운영: `https://j14a608.p.ssafy.io/api/login/oauth2/code/google`
   - 로컬: `http://localhost:8080/api/login/oauth2/code/google`

### Gmail SMTP 앱 비밀번호

1. Google 계정 → **보안** → **2단계 인증** 활성화
2. **앱 비밀번호** 생성 (16자리) → `MAIL_PASSWORD`에 설정

### AWS S3

1. IAM 사용자 생성 및 `AmazonS3FullAccess` 정책 부여
2. 버킷 이름: `petfolio-wedes` (기본값)
3. CORS 설정 (필요 시):
   ```json
   [{"AllowedOrigins": ["https://j14a608.p.ssafy.io"], "AllowedMethods": ["GET","PUT","POST","DELETE"], "AllowedHeaders": ["*"]}]
   ```

### SSAFY 금융 API

- Base URL: `https://finopenapi.ssafy.io/ssafy/api/v1/`
- Mock 가맹점 코드:
  - 펫 관련: `17232, 17233, 17234, 17237, 17238, 17240`
  - 일반: `17244~17261`

### HuggingFace 모델 (GPU 워커)

GPU 워커 최초 실행 시 아래 모델이 자동 다운로드됩니다 (인터넷 연결 필요).

| 모델 | 용도 |
|------|------|
| `stabilityai/stable-diffusion-xl-base-1.0` | 스티커 이미지 생성 |
| `artificialguybr/StickersRedmond` | SDXL LoRA |
| `Qwen/Qwen2.5-VL-3B-Instruct` | 반려동물 특징 추출 |

---

## 배포 전 체크리스트

- [ ] MySQL DB `petfolio` 생성 완료
- [ ] Jenkins Credentials 전체 등록 (백엔드 14개 + AI 3개)
- [ ] Google OAuth2 리디렉션 URI 등록
- [ ] Gmail 앱 비밀번호 발급
- [ ] AWS S3 버킷 및 IAM 계정 준비
- [ ] SSAFY API Key 발급
- [ ] Redis 비밀번호 설정
- [ ] JWT Secret 키 생성 (256비트 이상)
- [ ] Nginx SSL 인증서 발급 (Certbot 권장)
- [ ] Jenkins Webhook 설정 (`develop-be`, `develop-fe`, `develop-ai`)
- [ ] 백엔드 컨테이너 정상 동작 확인
- [ ] AI 서버 컨테이너 정상 동작 확인 (`GET /ai/health`)
- [ ] 프론트엔드 Health Check 통과
- [ ] Swagger UI 접근 확인 (`/api/swagger`)
- [ ] GPU 워커 실행 및 폴링 동작 확인
