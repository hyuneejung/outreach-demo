package com.example.admissions.service;

import com.example.admissions.domain.*;
import com.example.admissions.dto.*;
import com.example.admissions.exception.ApiException;
import com.example.admissions.exception.ErrorCode;
import com.example.admissions.repository.ApplicationRepository;
import com.example.admissions.repository.DepartmentRepository;
import com.example.admissions.repository.ProgramRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@Transactional(readOnly = true)
public class ApplicationService {

    private final ApplicationRepository applicationRepo;
    private final ProgramRepository programRepo;
    private final DepartmentRepository departmentRepo;

    public ApplicationService(ApplicationRepository applicationRepo,
                              ProgramRepository programRepo,
                              DepartmentRepository departmentRepo) {
        this.applicationRepo = applicationRepo;
        this.programRepo = programRepo;
        this.departmentRepo = departmentRepo;
    }

    // 신청 생성 (스펙 6절)
    @Transactional
    public ApplicationResponse create(ApplicationCreateRequest req) {
        // 1. 프로그램 조회 + 활성 확인
        Program program = programRepo.findById(req.programId())
                .filter(Program::isActive)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "프로그램을 찾을 수 없습니다."));

        // 2. 운영 기간 확인
        if (req.requestedDate().isBefore(program.getStartDate())
                || req.requestedDate().isAfter(program.getEndDate())) {
            throw new ApiException(ErrorCode.OUT_OF_RANGE, "프로그램 운영 기간이 아닙니다.");
        }

        // 3. 학년 최소 1개
        if (!(req.targetGrade1() || req.targetGrade2() || req.targetGrade3())) {
            throw new ApiException(ErrorCode.NO_TARGET_GRADE, "대상 학년을 1개 이상 선택해주세요.");
        }

        // 4. venue OTHER ↔ venueOther
        boolean hasOther = req.venueOther() != null && !req.venueOther().isBlank();
        if (req.venue() == Venue.OTHER && !hasOther) {
            throw new ApiException(ErrorCode.INVALID_VENUE_INPUT, "장소를 직접 입력해주세요.");
        }
        if (req.venue() != Venue.OTHER && hasOther) {
            throw new ApiException(ErrorCode.INVALID_VENUE_INPUT, "장소 직접 입력은 기타일 때만 가능합니다.");
        }

        // 5. 희망 학과 검증 (XOR / 우선순위 중복 / active)
        validateDesiredDepartments(req.desiredDepartments());

        // 6. 중복 신청 차단 (CANCELED 제외)
        boolean dup = applicationRepo.existsByProgramIdAndTeacherEmailAndRequestedDateAndStatusNot(
                program.getId(), req.teacherEmail(), req.requestedDate(), ApplicationStatus.CANCELED);
        if (dup) {
            throw new ApiException(ErrorCode.DUPLICATE_APPLICATION, "이미 같은 날짜에 신청한 내역이 있습니다.");
        }

        // 7. 슬롯 정원 확인
        long reserved = applicationRepo.countByProgramIdAndRequestedDateAndStatusIn(
                program.getId(), req.requestedDate(), ProgramService.RESERVED);
        if (reserved + 1 > program.getDailyApplicationLimit()) {
            throw new ApiException(ErrorCode.CAPACITY_EXCEEDED, "해당 날짜 신청이 마감되었습니다.");
        }

        // 8~9. 저장
        Application app = new Application();
        app.setProgramId(program.getId());
        app.setRequestedDate(req.requestedDate());
        app.setSchoolName(req.schoolName());
        app.setTeacherName(req.teacherName());
        app.setTeacherEmail(req.teacherEmail());
        app.setTeacherPhone(req.teacherPhone());
        app.setParticipantCount(req.participantCount());
        app.setPreferredTimeSlot(req.preferredTimeSlot());
        app.setVenue(req.venue());
        app.setVenueOther(req.venue() == Venue.OTHER ? req.venueOther() : null);
        app.setTargetGrade1(req.targetGrade1());
        app.setTargetGrade2(req.targetGrade2());
        app.setTargetGrade3(req.targetGrade3());
        app.setMemo(req.memo());
        app.setStatus(ApplicationStatus.PENDING);
        for (DesiredDepartmentInput d : req.desiredDepartments()) {
            boolean isCustom = d.departmentId() == null;
            app.addDesiredDepartment(new ApplicationDepartment(
                    isCustom ? null : d.departmentId(),
                    isCustom ? d.customName() : null,
                    d.preferenceOrder()));
        }
        return toResponse(applicationRepo.save(app), program.getName(), true);
    }

    private void validateDesiredDepartments(List<DesiredDepartmentInput> list) {
        Set<Integer> orders = new HashSet<>();
        for (DesiredDepartmentInput d : list) {
            boolean hasId = d.departmentId() != null;
            boolean hasName = d.customName() != null && !d.customName().isBlank();
            // XOR
            if (hasId == hasName) {
                throw new ApiException(ErrorCode.INVALID_DEPARTMENT_INPUT,
                        "학과는 마스터 선택 또는 직접 입력 중 하나만 가능합니다.");
            }
            // 우선순위 중복
            if (!orders.add(d.preferenceOrder())) {
                throw new ApiException(ErrorCode.INVALID_DEPARTMENT_INPUT, "우선순위가 중복되었습니다.");
            }
            // 마스터 active 확인
            if (hasId && !departmentRepo.existsByIdAndActiveTrue(d.departmentId())) {
                throw new ApiException(ErrorCode.INVALID_DEPARTMENT_INPUT, "유효하지 않은 학과입니다.");
            }
        }
    }

    // 본인 신청 내역
    public List<ApplicationResponse> findByEmail(String email) {
        return applicationRepo.findByTeacherEmailOrderByCreatedAtDesc(email)
                .stream().map(a -> toResponse(a, programName(a), false)).toList();
    }

    // 본인 취소 (PENDING만)
    @Transactional
    public void cancel(Long id, String email) {
        Application app = applicationRepo.findById(id)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "신청을 찾을 수 없습니다."));
        if (!app.getTeacherEmail().equalsIgnoreCase(email)) {
            throw new ApiException(ErrorCode.NOT_FOUND, "신청을 찾을 수 없습니다.");
        }
        if (app.getStatus() != ApplicationStatus.PENDING) {
            throw new ApiException(ErrorCode.OUT_OF_RANGE, "검토중 상태만 취소할 수 있습니다. 승인된 신청은 입학팀에 문의하세요.");
        }
        app.setStatus(ApplicationStatus.CANCELED);
        app.setUpdatedAt(Instant.now());
    }

    // ===== 관리자 =====
    public List<ApplicationResponse> search(ApplicationStatus status, LocalDate from, LocalDate to,
                                            Long programId, String q) {
        String query = (q == null || q.isBlank()) ? null : q;
        return applicationRepo.search(status, from, to, programId, query)
                .stream().map(a -> toResponse(a, programName(a), true)).toList();
    }

    public ApplicationResponse getByIdForAdmin(Long id) {
        Application a = applicationRepo.findById(id)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "신청을 찾을 수 없습니다."));
        return toResponse(a, programName(a), true);
    }

    @Transactional
    public ApplicationResponse updateStatus(Long id, ApplicationStatus status, String adminMemo) {
        Application app = applicationRepo.findById(id)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "신청을 찾을 수 없습니다."));

        // APPROVED 전환 시 슬롯 재검증 (현재 PENDING/APPROVED 외에서 올라올 때)
        if (status == ApplicationStatus.APPROVED && app.getStatus() != ApplicationStatus.APPROVED) {
            Program program = programRepo.findById(app.getProgramId())
                    .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "프로그램을 찾을 수 없습니다."));
            long reserved = applicationRepo.countByProgramIdAndRequestedDateAndStatusIn(
                    app.getProgramId(), app.getRequestedDate(), ProgramService.RESERVED);
            // 이미 PENDING으로 집계된 건이면 +1 불필요
            long base = app.getStatus() == ApplicationStatus.PENDING ? reserved : reserved + 1;
            if (base > program.getDailyApplicationLimit()) {
                throw new ApiException(ErrorCode.CAPACITY_EXCEEDED, "해당 날짜 정원을 초과합니다.");
            }
        }

        app.setStatus(status);
        if (adminMemo != null) app.setAdminMemo(adminMemo);
        app.setUpdatedAt(Instant.now());
        return toResponse(app, programName(app), true);
    }

    // ===== 매핑 =====
    private String programName(Application a) {
        return programRepo.findById(a.getProgramId()).map(Program::getName).orElse(null);
    }

    private ApplicationResponse toResponse(Application a, String programName, boolean includeAdminMemo) {
        List<DesiredDepartmentResponse> depts = a.getDesiredDepartments().stream()
                .sorted(Comparator.comparingInt(ApplicationDepartment::getPreferenceOrder))
                .map(this::toDeptResponse)
                .toList();
        return new ApplicationResponse(
                a.getId(), a.getProgramId(), programName, a.getRequestedDate(),
                a.getSchoolName(), a.getTeacherName(), a.getTeacherEmail(), a.getTeacherPhone(),
                a.getParticipantCount(), depts, a.getPreferredTimeSlot(),
                a.getVenue(), a.getVenueOther(),
                a.isTargetGrade1(), a.isTargetGrade2(), a.isTargetGrade3(),
                a.getMemo(), includeAdminMemo ? a.getAdminMemo() : null,
                a.getStatus(), a.getCreatedAt());
    }

    private DesiredDepartmentResponse toDeptResponse(ApplicationDepartment d) {
        if (d.getDepartmentId() != null) {
            String name = departmentRepo.findById(d.getDepartmentId()).map(Department::getName).orElse("(삭제된 학과)");
            return new DesiredDepartmentResponse(d.getDepartmentId(), name, false, d.getPreferenceOrder());
        }
        return new DesiredDepartmentResponse(null, d.getCustomName(), true, d.getPreferenceOrder());
    }
}
