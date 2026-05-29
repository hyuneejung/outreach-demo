# 대학교 입학팀 전공체험 출강 신청 시스템

대학교 입학팀이 여러 학과 재학생들과 함께 고등학교로 찾아가 전공체험을 진행하는
출강 프로그램의 신청 시스템. (모노레포: backend + frontend)

## 매일 개발 시작

```bash
# DB (Colima 런타임 사용)
colima start                 # docker 데몬 기동 (최초/재부팅 후)
docker compose up -d         # PostgreSQL 기동

cd backend  && ./gradlew bootRun       # 터미널 1 (백엔드 :8080)
cd frontend && npm run dev             # 터미널 2 (프론트 :5173)

# 앱:    http://localhost:5173
# 관리자: http://localhost:5173/admin/login
# DB:    DBeaver (localhost:5432 / admissions / app / app)
```

## DB 접속 정보

| 항목 | 값 |
|---|---|
| Host | localhost |
| Port | 5432 |
| Database | admissions |
| User | app |
| Password | app |

## 개발 단계 (스펙 10절)

- [x] Phase 1 — 환경 준비 (docker-compose, PostgreSQL 기동)
- [ ] Phase 2 — 백엔드 스캐폴드
- [ ] Phase 3 — 도메인/DB
- [ ] Phase 4 — 서비스/공개 컨트롤러
- [ ] Phase 5 — Security + 관리자 컨트롤러
- [ ] Phase 6 — 프론트 스캐폴드
- [ ] Phase 7 — 공개 페이지
- [ ] Phase 8 — 관리자 페이지
- [ ] Phase 9 — 다듬기
