# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

대학교 입학팀이 학과 재학생들과 고등학교로 찾아가 전공체험을 진행하는
**출강 프로그램 신청 시스템** (모노레포: Spring Boot 백엔드 + React 프론트).

**중요**: 이 저장소는 현재 스펙 주도 개발 단계다. 핵심 진실 원천은
`admissions-outreach-spec.md` 이며, 실제 코드는 단계별로 생성된다.
구현 작업 전 항상 이 스펙을 먼저 확인할 것. 현재 진행: Phase 1 완료
(docker-compose), backend/ frontend/ 디렉터리는 아직 미생성.

## 개발 명령어

```bash
# DB (Colima + Docker)
colima start                 # docker 데몬 (최초/재부팅 후)
docker compose up -d         # PostgreSQL 16 (:5432)

cd backend  && ./gradlew bootRun   # 백엔드 :8080
cd frontend && npm run dev         # 프론트 :5173
```

- 앱: http://localhost:5173 / 관리자: /admin/login
- DB: localhost:5432 / admissions / app / app

## 아키텍처

### 도메인 모델 (스펙 4절)
- `Program` — 출강 프로그램. `daily_application_limit` = **하루 신청 건수 상한**
- `Department` — 학과 마스터 (셀렉트용)
- `Application` — 신청 (status: PENDING→APPROVED/REJECTED/CANCELED)
- `ApplicationDepartment` — 희망학과 조인. `preference_order`로 우선순위(1~9)
- enum `Venue` (HALL/CLASSROOM/GYM/OTHER), `ApplicationStatus`

### 핵심 도메인 규칙 (DB 제약 + 서비스 양쪽에서 강제)
- **희망학과 XOR**: 각 항목은 `department_id` 또는 `custom_name` 중 하나만
- **우선순위 중복 불가** (application 내 unique)
- **중복신청 차단**: (program_id, teacher_email, requested_date), CANCELED 제외 부분 unique 인덱스
- **슬롯 정원**: reserved(PENDING+APPROVED) + 1 > limit → CAPACITY_EXCEEDED
- **venue=OTHER ↔ venue_other 필수** (체크 제약)
- **대상학년 최소 1개** (target_grade_1/2/3)
- 비즈니스 검증 순서는 스펙 6절 `ApplicationService.create()`를 그대로 따른다.

### 검증 3중 구조
같은 규칙이 (1) zod 스키마(프론트, 스펙 8절) (2) Bean Validation DTO(스펙 5절)
(3) DB CHECK 제약(스펙 4절) 세 곳에 걸쳐 있다. 규칙 변경 시 세 곳 모두 갱신.

### 인증
- Spring Security 6, 인메모리 admin 1명 (비밀번호 환경변수 ADMIN_PASSWORD)
- `/api/admin/**` 만 ROLE_ADMIN, 나머지 permitAll, CSRF disable
- 세션 쿠키 기반. 프론트 axios `withCredentials:true` + 401 인터셉터로 /admin/login 리다이렉트
- Vite proxy(`/api`→:8080)로 same-origin 처리 → CORS 설정 불필요

## 스펙 동기화 규칙
스키마/규칙 변경 시 `admissions-outreach-spec.md`의 해당 절(4 데이터모델 /
5 DTO·API / 6 비즈니스규칙 / 8 zod / 7.1 폼)을 **함께** 갱신한다.
README.md의 Phase 체크리스트도 진행에 맞춰 갱신.

---

# Claude Code Project Rules

## 1. Language
- 모든 응답은 한국어로 작성한다.

## 2. Code Style
- 코드 수정 시 최소 변경 원칙을 따른다.
- 기존 구조를 유지하고 필요한 부분만 수정한다.
- 주석은 핵심 로직에만 간결하게 작성한다.

## 3. Safety / Confirmation Policy
- 파일 생성, 삭제, 덮어쓰기, 코드 수정 등 중요한 작업은 반드시 사용자에게 확인한다.

## 4. Explanation Style
- 설명은 간결하게 한다.
- 불필요한 배경 설명은 생략하고 결과 중심으로 답한다.

## 5. Terminal / Commands
- 실행 명령어는 항상 먼저 제시하고, 설명은 아래에 짧게 작성한다.

## 6. Project Behavior
- 가능한 한 현재 프로젝트 구조를 분석한 뒤 수정한다.
- 새 라이브러리 추가 시 이유를 먼저 설명한다.

## 7. Git
- commit 메시지는 짧고 명확하게 작성한다.
- 기본 형식: "feat: ~ / fix: ~ / refactor: ~"

## 8. Warnings
- 위험한 명령어 (rm -rf 등)는 반드시 경고 후 실행 여부를 묻는다.
