# 대학교 입학팀 전공체험 출강 신청 시스템 — 개발 스펙 / 프롬프트

> 개인 프로젝트. **대학교 입학팀이 여러 학과의 재학생들과 함께 고등학교로 찾아가서 전공체험을 진행**하는 출강 프로그램의 신청 시스템.
> 고등학교 교사가 원하는 날짜·희망 학과(복수, 우선순위)·시간대·장소·대상 학년을 입력해 신청한다.
> 이 문서를 Claude(또는 다른 에이전트)에 던지면 그대로 개발을 시작할 수 있도록 작성됨.

---

## 1. 도메인 / 사용자

### 핵심 행위자
- **신청자(공개 사용자)**: 고등학교 교사
- **출강 주체**: 대학교 입학팀 + 학과별 재학생들 (여러 학과가 같이 출장)
- **운영자(관리자)**: 대학교 입학팀. 본 스코프 포함

### 신청자 흐름
1. 메인 = **캘린더**. 출강 가능 일정 마커
2. 날짜 클릭 → 그 날짜에 운영되는 프로그램 목록 + 잔여 출강 슬롯
3. 프로그램 선택 → **신청 폼**
4. 폼 입력 항목:
   - 학교명, 교사명, 교사 이메일·전화
   - 참여인원 (학생 수, 자료 준비용)
   - **희망 학과 (1·2·3 순위, 셀렉트+기타)**
   - **희망 시간대/교시** (예: "3-4교시", "오후")
   - **행사 장소** (강당 / 교실 / 체육관 / 기타)
   - **대상 학년** (고1·고2·고3 복수 체크)
   - 비고 (선택)
5. 입학팀이 검토 → 가능한 학과 매칭 → 승인/반려
6. "내 신청 내역" 페이지에서 본인 이메일로 조회·취소

### 관리자 흐름 (`/admin`)
- 프로그램 CRUD · 학과 마스터 CRUD · 신청 목록(필터·승인/반려/매칭메모) · (선택) 대시보드

### 도메인 규칙
- 일자별 정원 = **신청 건수 상한** (`daily_application_limit`). 대학교 출강 자원이 한정되기 때문
- 동일 (program, teacher_email, date) 중복 차단 (CANCELED 제외)
- 희망 학과는 **1개 이상** + 우선순위 중복 불가 (1·2·3 순위)
- 각 희망 학과는 `department_id` (마스터) **또는** `custom_name` (직접입력) 둘 중 하나만 (XOR)
- 대상 학년은 1개 이상 선택
- 상태: `PENDING` → `APPROVED` / `REJECTED` / `CANCELED`

---

## 2. 기술 스택

| 영역 | 기술 | 비고 |
|---|---|---|
| 백엔드 | Spring Boot 3 + Web + JPA + Validation | Java 17+ |
| 보안 | Spring Security 6 | 관리자 인증 (인메모리 1명) |
| DB | PostgreSQL 16 (Docker) | DBeaver |
| 빌드 | Gradle / Vite | |
| 프론트 | React + Vite + TypeScript | |
| 라우팅 | react-router-dom | |
| 폼 | react-hook-form + zod | |
| 캘린더 | react-big-calendar | |
| 테이블(관리자) | TanStack Table | |
| 서버 상태 | TanStack Query | |
| HTTP | axios (401 인터셉터) | |

---

## 3. 프로젝트 폴더 구조 (모노레포)

```
program-application/
├─ docker-compose.yml
├─ README.md
├─ backend/
│  └─ src/main/java/com/example/admissions/
│     ├─ AdmissionsApplication.java
│     ├─ domain/
│     │  ├─ Program.java
│     │  ├─ Department.java
│     │  ├─ Application.java
│     │  ├─ ApplicationDepartment.java     (조인 엔티티 + preference_order)
│     │  ├─ ApplicationStatus.java
│     │  └─ Venue.java                     (enum: HALL/CLASSROOM/GYM/OTHER)
│     ├─ repository/
│     ├─ service/
│     ├─ controller/
│     │  ├─ public_/
│     │  └─ admin/
│     ├─ dto/
│     └─ config/                           (SecurityConfig, WebConfig, GlobalExceptionHandler)
└─ frontend/
   └─ src/
      ├─ pages/
      │  ├─ public_/                       (CalendarPage, ProgramsForDatePage, ApplyPage, MyApplicationsPage)
      │  └─ admin/                         (Login, Layout, Programs, Departments, Applications, Dashboard)
      ├─ components/form/
      │  ├─ DesiredMajorList.tsx           (우선순위 1·2·3 슬롯, 추가/제거)
      │  ├─ TimeSlotField.tsx
      │  ├─ VenueField.tsx
      │  └─ TargetGradesField.tsx
      ├─ api/
      └─ schemas/
```

---

## 4. 데이터 모델 (PostgreSQL)

### `departments` — 학과 마스터
| 컬럼 | 타입 | 비고 |
|---|---|---|
| id | bigserial PK | |
| name | varchar(100) not null unique | |
| sort_order | int not null default 0 | |
| active | boolean not null default true | |
| created_at | timestamptz not null default now() | |

### `programs` — 출강 프로그램
| 컬럼 | 타입 | 비고 |
|---|---|---|
| id | bigserial PK | |
| name | varchar(200) not null | 예: "2026 전공체험 출강 프로그램" |
| description | text | |
| start_date | date not null | 출강 가능 시작일 |
| end_date | date not null | 출강 가능 종료일 |
| daily_application_limit | int not null check (daily_application_limit > 0) | **하루 출강 가능 학교 수** |
| active | boolean not null default true | |
| created_at | timestamptz not null default now() | |
| updated_at | timestamptz | |

### `applications` — 신청
| 컬럼 | 타입 | 비고 |
|---|---|---|
| id | bigserial PK | |
| program_id | bigint not null FK → programs.id | |
| requested_date | date not null | |
| school_name | varchar(200) not null | |
| teacher_name | varchar(100) not null | |
| teacher_email | varchar(200) not null | |
| teacher_phone | varchar(30) not null | |
| participant_count | int not null check (participant_count > 0) | 학생 수 (자료·인솔 준비용) |
| preferred_time_slot | varchar(100) not null | 예: "3-4교시", "오후" |
| venue | varchar(20) not null | enum: HALL/CLASSROOM/GYM/OTHER |
| venue_other | varchar(200) | venue='OTHER' 일 때 자유 입력 |
| target_grade_1 | boolean not null default false | 고1 |
| target_grade_2 | boolean not null default false | 고2 |
| target_grade_3 | boolean not null default false | 고3 |
| memo | text | 교사 비고 |
| status | varchar(20) not null default 'PENDING' | |
| admin_memo | text | 입학팀 매칭/사유 메모 |
| created_at | timestamptz not null default now() | |
| updated_at | timestamptz | |

### `application_departments` — 희망 학과 (다대다 + 우선순위)
| 컬럼 | 타입 | 비고 |
|---|---|---|
| id | bigserial PK | |
| application_id | bigint not null FK → applications.id on delete cascade | |
| department_id | bigint FK → departments.id | 마스터 선택 시 |
| custom_name | varchar(200) | "기타(직접입력)" 시 |
| preference_order | int not null check (preference_order BETWEEN 1 AND 9) | 1·2·3… |

### 인덱스 / 제약 (`schema-extra.sql`)

```sql
-- 학과 XOR: department_id 와 custom_name 중 정확히 하나만
ALTER TABLE application_departments
  ADD CONSTRAINT ck_app_dept_xor
  CHECK (
    (department_id IS NOT NULL AND custom_name IS NULL)
    OR
    (department_id IS NULL AND custom_name IS NOT NULL)
  );

-- 같은 application 안에서 우선순위 중복 금지
ALTER TABLE application_departments
  ADD CONSTRAINT uq_app_pref UNIQUE (application_id, preference_order);

-- venue=OTHER 일 때만 venue_other 필수 (역도 성립)
ALTER TABLE applications
  ADD CONSTRAINT ck_venue_other
  CHECK (
    (venue = 'OTHER' AND venue_other IS NOT NULL)
    OR
    (venue <> 'OTHER' AND venue_other IS NULL)
  );

-- 학년 최소 1개 체크
ALTER TABLE applications
  ADD CONSTRAINT ck_target_grades_any
  CHECK (target_grade_1 OR target_grade_2 OR target_grade_3);

-- 조회 인덱스
CREATE INDEX IF NOT EXISTS idx_applications_program_date
  ON applications(program_id, requested_date);
CREATE INDEX IF NOT EXISTS idx_applications_email
  ON applications(teacher_email);
CREATE INDEX IF NOT EXISTS idx_applications_status
  ON applications(status);
CREATE INDEX IF NOT EXISTS idx_app_dept_app
  ON application_departments(application_id);

-- 중복 신청 방지 (취소 제외)
CREATE UNIQUE INDEX IF NOT EXISTS uq_application_dup
  ON applications(program_id, teacher_email, requested_date)
  WHERE status <> 'CANCELED';
```

---

## 5. API 설계

베이스: `http://localhost:8080/api` (관리자: `/api/admin/...`, Spring Security 보호)

### 공개 API
| Method | Path | 설명 |
|---|---|---|
| GET | `/programs?from=&to=` | 기간 내 활성 프로그램 |
| GET | `/programs/{id}` | 상세 |
| GET | `/programs/by-date?date=` | 해당 날짜 운영 프로그램 + 잔여 슬롯(`remainingApplications`) |
| GET | `/departments` | 활성 학과 마스터 (셀렉트용) |
| POST | `/applications` | 신청 생성 |
| GET | `/applications?email=` | 본인 신청 내역 |
| DELETE | `/applications/{id}?email=` | 본인 취소 |

### 관리자 API
| Method | Path | 설명 |
|---|---|---|
| POST | `/admin/login` (form) | Spring Security 폼 로그인 |
| POST | `/admin/logout` | 로그아웃 |
| GET | `/admin/me` | 인증 체크 |
| CRUD | `/admin/programs[/{id}]` | 프로그램 |
| CRUD | `/admin/departments[/{id}]` | 학과 마스터 |
| GET | `/admin/applications?status=&from=&to=&programId=&q=` | 신청 목록 (필터·검색) |
| GET | `/admin/applications/{id}` | 상세 (희망 학과 우선순위 포함) |
| PATCH | `/admin/applications/{id}/status` | 상태 변경 + admin_memo |
| GET | `/admin/stats/daily?from=&to=` | 일자별 통계 (대시보드) |

### DTO

```java
public enum Venue { HALL, CLASSROOM, GYM, OTHER }

public record DesiredDepartmentInput(
    Long departmentId,            // XOR
    @Size(max = 200) String customName,
    @NotNull @Min(1) @Max(9) Integer preferenceOrder
) {}

public record ApplicationCreateRequest(
    @NotNull Long programId,
    @NotNull @FutureOrPresent LocalDate requestedDate,
    @NotBlank @Size(max = 200) String schoolName,
    @NotBlank @Size(max = 100) String teacherName,
    @NotBlank @Email String teacherEmail,
    @NotBlank @Pattern(regexp = "^[0-9\\-+() ]{8,30}$") String teacherPhone,
    @NotNull @Min(1) @Max(500) Integer participantCount,

    @NotEmpty @Size(min = 1, max = 9) @Valid
    List<DesiredDepartmentInput> desiredDepartments,

    @NotBlank @Size(max = 100) String preferredTimeSlot,
    @NotNull Venue venue,
    @Size(max = 200) String venueOther,

    boolean targetGrade1,
    boolean targetGrade2,
    boolean targetGrade3,

    @Size(max = 1000) String memo
) {}

public record DesiredDepartmentResponse(
    Long departmentId,
    String name,                  // 마스터 이름 또는 customName
    boolean custom,
    int preferenceOrder
) {}

public record ApplicationResponse(
    Long id,
    Long programId,
    String programName,
    LocalDate requestedDate,
    String schoolName,
    String teacherName,
    String teacherEmail,
    String teacherPhone,
    int participantCount,
    List<DesiredDepartmentResponse> desiredDepartments,  // preferenceOrder asc
    String preferredTimeSlot,
    Venue venue,
    String venueOther,
    boolean targetGrade1,
    boolean targetGrade2,
    boolean targetGrade3,
    String memo,
    String adminMemo,             // 공개 응답은 null
    ApplicationStatus status,
    Instant createdAt
) {}

public record DateAvailabilityResponse(
    Long programId,
    String programName,
    String description,
    int dailyApplicationLimit,
    int reservedApplications,
    int remainingApplications
) {}
```

### 에러 코드
`VALIDATION_ERROR` (400) · `DUPLICATE_APPLICATION` (409) · `CAPACITY_EXCEEDED` (409, 슬롯 만석) · `OUT_OF_RANGE` (409) · `INVALID_DEPARTMENT_INPUT` (400, XOR/우선순위 위반) · `INVALID_VENUE_INPUT` (400) · `NO_TARGET_GRADE` (400) · `UNAUTHORIZED` (401) · `NOT_FOUND` (404)

---

## 6. 비즈니스 규칙

### `ApplicationService.create(req)`
```
1. Program 조회 → 없거나 inactive → 404
2. requestedDate ∈ [start_date, end_date] → 아니면 409 OUT_OF_RANGE
3. 학년 최소 1개 (targetGrade1/2/3 중 하나라도 true) → 아니면 400 NO_TARGET_GRADE
4. venue=OTHER 면 venueOther 필수, 아니면 venueOther 는 null → 400 INVALID_VENUE_INPUT
5. desiredDepartments 검증:
   - size >= 1
   - 각 항목 XOR (departmentId XOR customName)
   - preferenceOrder 중복 없음
   - departmentId 있으면 Department 존재·active 확인
   → 위반 시 400 INVALID_DEPARTMENT_INPUT
6. 중복 체크: (program_id, teacher_email, requested_date) status<>CANCELED 존재 → 409 DUPLICATE
7. 슬롯 정원 체크 (트랜잭션 내):
     reserved = COUNT(*) WHERE program_id=? AND requested_date=?
                          AND status IN ('PENDING','APPROVED')
     IF reserved + 1 > program.daily_application_limit → 409 CAPACITY_EXCEEDED
8. insert applications (status='PENDING')
9. insert application_departments (각 항목)
```

### `cancel(id, email)`
- 본인 + status='PENDING' 만 가능. 'APPROVED' 면 관리자 문의 안내

### 관리자 `updateStatus(id, req)`
- APPROVED 로 바꿀 때 슬롯 재검증
- admin_memo 저장, updated_at 갱신

### 동시성
- MVP: `@Transactional` + DB unique 제약
- 부하 시 동일 (program_id, date) row 잠금 또는 카운터 테이블

---

## 7. 프론트엔드 흐름

### 공개
| 경로 | 페이지 | 핵심 |
|---|---|---|
| `/` | CalendarPage | react-big-calendar, 일정 마커 |
| `/date/:date` | ProgramsForDatePage | 카드 + 잔여 슬롯. 만석 시 비활성 |
| `/apply?programId=&date=` | ApplyPage | 폼 — 아래 7.1 참고 |
| `/my` | MyApplicationsPage | 이메일 조회 + 취소 |

### 관리자 (`/admin/*`)
| 경로 | 페이지 |
|---|---|
| `/admin/login` | 폼 로그인 |
| `/admin` | 대시보드 (선택) |
| `/admin/programs` | CRUD 모달 |
| `/admin/departments` | CRUD + 정렬 |
| `/admin/applications` | TanStack Table + 필터(상태/날짜/프로그램/검색) + 상세 모달 + 승인/반려 |

`AdminLayout` 이 mount 시 `GET /api/admin/me` 로 인증 체크, 401 시 `/admin/login` 리다이렉트.

### 7.1 ApplyPage 폼 구조

```
[헤더] 프로그램명 + 날짜 (읽기전용)

[학교 정보]
  학교명*               [text]
  교사명*               [text]
  이메일*               [email]
  전화*                 [text]

[행사 정보]
  참여 학생 수*         [number]
  희망 시간대/교시*     [text or select: 1-2교시 / 3-4교시 / 5-6교시 / 오전 / 오후 / 기타]
  행사 장소*            [radio: 강당 / 교실 / 체육관 / 기타]
                        (기타 선택 시) 장소 직접 입력 [text]
  대상 학년*            [checkbox] 고1  [checkbox] 고2  [checkbox] 고3   (최소 1개)

[희망 학과 (우선순위)]                 ← DesiredMajorList 컴포넌트
  1순위*  [select 학과 마스터 / "기타(직접입력)"]  (기타 선택 시 옆에 텍스트)
  2순위   [select] [기타→텍스트]                  [- 제거]
  3순위   [select] [기타→텍스트]                  [- 제거]
  [+ 학과 추가]                                   (최대 9순위까지)

[비고]
  요청사항              [textarea, 선택]

[제출]
```

---

## 8. zod 스키마

```ts
import { z } from 'zod';

export const Venue = z.enum(['HALL', 'CLASSROOM', 'GYM', 'OTHER']);

const desiredDept = z.discriminatedUnion('majorMode', [
  z.object({
    majorMode: z.literal('SELECT'),
    departmentId: z.number().int().positive(),
    customName: z.undefined().optional(),
    preferenceOrder: z.number().int().min(1).max(9),
  }),
  z.object({
    majorMode: z.literal('CUSTOM'),
    departmentId: z.undefined().optional(),
    customName: z.string().min(1, '학과를 입력해주세요').max(200),
    preferenceOrder: z.number().int().min(1).max(9),
  }),
]);

export const applicationSchema = z.object({
  programId: z.number().int().positive(),
  requestedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  schoolName: z.string().min(1).max(200),
  teacherName: z.string().min(1).max(100),
  teacherEmail: z.string().email(),
  teacherPhone: z.string().regex(/^[0-9\-+() ]{8,30}$/),
  participantCount: z.number().int().min(1).max(500),

  desiredDepartments: z.array(desiredDept)
    .min(1, '희망 학과를 1개 이상 선택해주세요')
    .max(9)
    .refine(
      (arr) => new Set(arr.map(d => d.preferenceOrder)).size === arr.length,
      '우선순위가 중복되었습니다',
    ),

  preferredTimeSlot: z.string().min(1).max(100),
  venue: Venue,
  venueOther: z.string().max(200).optional().or(z.literal('')),

  targetGrade1: z.boolean(),
  targetGrade2: z.boolean(),
  targetGrade3: z.boolean(),

  memo: z.string().max(1000).optional().or(z.literal('')),
})
.refine(d => d.targetGrade1 || d.targetGrade2 || d.targetGrade3,
        { message: '대상 학년을 1개 이상 선택해주세요', path: ['targetGrade1'] })
.refine(d => d.venue !== 'OTHER' || (d.venueOther && d.venueOther.length > 0),
        { message: '장소를 직접 입력해주세요', path: ['venueOther'] });
```

---

## 9. Spring Security 설정

### 정책
- 인메모리 admin 1명, 비밀번호는 환경변수
- `/api/admin/**` 만 ROLE_ADMIN
- CSRF disable (SPA + 세션 쿠키, 운영 시엔 token 방식 검토)
- 로그인 성공/실패 JSON 응답

### `SecurityConfig.java`
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .anyRequest().permitAll()
            )
            .formLogin(form -> form
                .loginProcessingUrl("/api/admin/login")
                .successHandler((req, res, a) -> res.setStatus(200))
                .failureHandler((req, res, e) -> res.setStatus(401))
            )
            .logout(out -> out
                .logoutUrl("/api/admin/logout")
                .logoutSuccessHandler((req, res, a) -> res.setStatus(204))
            )
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((req, res, e) -> res.setStatus(401))
            );
        return http.build();
    }

    @Bean
    UserDetailsService users(PasswordEncoder encoder,
                             @Value("${app.admin.username}") String username,
                             @Value("${app.admin.password}") String password) {
        return new InMemoryUserDetailsManager(
            User.withUsername(username).password(encoder.encode(password)).roles("ADMIN").build());
    }

    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }
}
```

프론트 axios:
```ts
const client = axios.create({ withCredentials: true });
client.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401 && location.pathname.startsWith('/admin'))
      location.href = '/admin/login';
    return Promise.reject(err);
  },
);
```

---

## 10. 단계별 개발 순서 (체크리스트)

### Phase 1 — 환경 준비
- [ ] 폴더 + `docker-compose.yml`
- [ ] `docker compose up -d` → PostgreSQL 기동
- [ ] DBeaver 접속

### Phase 2 — 백엔드 스캐폴드
- [ ] start.spring.io: Web · JPA · Validation · Security · PostgreSQL
- [ ] `application.yml`
- [ ] `./gradlew bootRun`

### Phase 3 — 도메인/DB
- [ ] 엔티티 5개 (`Program`, `Department`, `Application`, `ApplicationDepartment`, enum `ApplicationStatus`/`Venue`)
- [ ] Repository
- [ ] `schema-extra.sql` 적용 (XOR / 우선순위 unique / venue check / 학년 check / 부분 unique 인덱스)
- [ ] DBeaver 로 더미 데이터 입력 (13절)

### Phase 4 — 서비스/공개 컨트롤러
- [ ] `ProgramService.findActiveBetween`, `findByDateWithAvailability`
- [ ] `DepartmentService.findActive`
- [ ] `ApplicationService.create()` — 6절 규칙 그대로
- [ ] `cancel`, `findByEmail`
- [ ] `GlobalExceptionHandler`
- [ ] curl 검증 (정상 / 슬롯 만석 / 중복 / XOR / 학년 0 / venue OTHER 누락)

### Phase 5 — Security + 관리자 컨트롤러
- [ ] `SecurityConfig`
- [ ] `/admin/me`, programs · departments CRUD, applications 필터·status PATCH
- [ ] (선택) stats/daily
- [ ] curl 로 login → 보호 API

### Phase 6 — 프론트 스캐폴드
- [ ] `npm create vite@latest frontend -- --template react-ts`
- [ ] `npm i react-router-dom react-hook-form zod @hookform/resolvers @tanstack/react-query @tanstack/react-table react-big-calendar date-fns axios`
- [ ] vite proxy, axios 401 인터셉터

### Phase 7 — 공개 페이지
- [ ] 라우팅 4개
- [ ] CalendarPage / ProgramsForDatePage
- [ ] ApplyPage + `DesiredMajorList`, `TimeSlotField`, `VenueField`, `TargetGradesField`
- [ ] MyApplicationsPage

### Phase 8 — 관리자 페이지
- [ ] AdminLogin, AdminLayout 가드
- [ ] AdminProgramsPage / AdminDepartmentsPage / AdminApplicationsPage
- [ ] (선택) AdminDashboardPage

### Phase 9 — 다듬기
- [ ] 로딩/에러 UI 통일
- [ ] 모바일 반응형
- [ ] (선택) 알림 메일

---

## 11. CORS / Vite proxy

```ts
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': { target: 'http://localhost:8080', changeOrigin: true } } },
});
```

세션 쿠키 + 프록시 덕분에 같은 origin 처럼 보임 → CORS 추가 설정 불필요.

---

## 12. 핵심 설정 파일

### `docker-compose.yml`
```yaml
services:
  db:
    image: postgres:16
    container_name: admissions-db
    environment:
      POSTGRES_DB: admissions
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      TZ: Asia/Seoul
    ports: ["5432:5432"]
    volumes: [./pgdata:/var/lib/postgresql/data]
    restart: unless-stopped
```

### `application.yml`
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/admissions
    username: app
    password: app
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
    properties:
      hibernate:
        format_sql: true
        jdbc:
          time_zone: Asia/Seoul

server:
  port: 8080
  servlet:
    encoding:
      charset: UTF-8
      force: true

app:
  admin:
    username: ${ADMIN_USERNAME:admin}
    password: ${ADMIN_PASSWORD:changeme!}

logging:
  level:
    org.hibernate.SQL: DEBUG
```

---

## 13. DBeaver 접속 + 시드 데이터
- Host `localhost` / Port `5432` / DB `admissions` / User `app` / PW `app`

```sql
INSERT INTO departments (name, sort_order, active) VALUES
  ('컴퓨터공학과', 10, true),
  ('전자공학과',   20, true),
  ('기계공학과',   30, true),
  ('화학공학과',   40, true),
  ('경영학과',     50, true),
  ('국어국문학과', 60, true),
  ('심리학과',     70, true);

INSERT INTO programs (name, description, start_date, end_date, daily_application_limit, active)
VALUES (
  '2026 전공체험 출강 프로그램',
  '대학교 입학팀과 학과 재학생들이 고등학교로 찾아가 전공별 체험·진로 멘토링을 진행합니다.',
  '2026-06-01', '2026-12-20', 2, true
);
```

---

## 14. 매일 개발 시작
```bash
docker compose up -d
cd backend  && ./gradlew bootRun       # 터미널 1
cd frontend && npm run dev             # 터미널 2
# 앱:    http://localhost:5173
# 관리자: http://localhost:5173/admin/login
# DB:    DBeaver
```

---

## 15. 향후 확장

- **학교 주소·연락 담당자** — 출강 도메인이라 결국 필요해질 가능성 큼. 현재는 입학팀이 학교명만 보고 자체 DB로 처리한다는 전제
- **요일/시간대 정책** — 프로그램별 운영 가능 요일·시간 제약
- **학과 매칭 결과** — 관리자가 "확정 학과 N개" 별도로 기록하는 컬럼/조인 (희망과 분리)
- **알림** — 신청 접수·승인·반려 이메일 (Spring Mail)
- **인증 강화** — 교사 매직링크 또는 학교 코드 기반
- **CSV 내보내기** / 통계 차트
- **Flyway** 도입, 테스트(Repository · Controller · 슬롯 동시성)
- **배포** — Docker 이미지 + Railway/Fly.io

---

## 16. 이 문서를 프롬프트로 쓰는 법

새 Claude Code 세션에서:
> "첨부한 `admissions-outreach-spec.md` 대로 개발 시작하자. **Phase 1 부터 차례대로** 진행해줘. 각 Phase 끝날 때마다 확인 방법 알려주고, 내가 OK 하면 다음 단계로."

특정 단계만:
> "Phase 4 (서비스/공개 컨트롤러) 만 구현해줘. 6절 규칙 그대로 + curl 검증 명령도 포함."

스펙 수정 시:
> "스펙 4절 `applications` 에 `school_address varchar(300)` 추가, 5절 DTO·8절 zod·7.1 폼 구조도 같이 갱신해줘."

