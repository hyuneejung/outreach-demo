-- 스펙 4절: JPA(ddl-auto)로 만든 테이블에 추가 제약/인덱스 적용
-- 서비스 레벨 검증과 별개로 DB 레벨 이중 방어 (특히 부분 unique 인덱스는 동시성 중복 방지)

-- 학과 XOR: department_id 와 custom_name 중 정확히 하나만
ALTER TABLE application_departments
  DROP CONSTRAINT IF EXISTS ck_app_dept_xor;
ALTER TABLE application_departments
  ADD CONSTRAINT ck_app_dept_xor
  CHECK (
    (department_id IS NOT NULL AND custom_name IS NULL)
    OR
    (department_id IS NULL AND custom_name IS NOT NULL)
  );

-- 같은 application 안에서 우선순위 중복 금지
ALTER TABLE application_departments
  DROP CONSTRAINT IF EXISTS uq_app_pref;
ALTER TABLE application_departments
  ADD CONSTRAINT uq_app_pref UNIQUE (application_id, preference_order);

-- venue=OTHER 일 때만 venue_other 필수 (역도 성립)
ALTER TABLE applications
  DROP CONSTRAINT IF EXISTS ck_venue_other;
ALTER TABLE applications
  ADD CONSTRAINT ck_venue_other
  CHECK (
    (venue = 'OTHER' AND venue_other IS NOT NULL)
    OR
    (venue <> 'OTHER' AND venue_other IS NULL)
  );

-- 학년 최소 1개
ALTER TABLE applications
  DROP CONSTRAINT IF EXISTS ck_target_grades_any;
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
