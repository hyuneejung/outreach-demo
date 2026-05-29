package com.example.admissions.service;

import com.example.admissions.domain.Application;
import com.example.admissions.domain.ApplicationStatus;
import com.example.admissions.domain.Program;
import com.example.admissions.dto.DateAvailabilityResponse;
import com.example.admissions.dto.ProgramDtos.ProgramRequest;
import com.example.admissions.dto.ProgramDtos.ProgramResponse;
import com.example.admissions.exception.ApiException;
import com.example.admissions.exception.ErrorCode;
import com.example.admissions.repository.ApplicationRepository;
import com.example.admissions.repository.ProgramRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class ProgramService {

    static final List<ApplicationStatus> RESERVED = List.of(ApplicationStatus.PENDING, ApplicationStatus.APPROVED);

    private final ProgramRepository programRepo;
    private final ApplicationRepository applicationRepo;

    public ProgramService(ProgramRepository programRepo, ApplicationRepository applicationRepo) {
        this.programRepo = programRepo;
        this.applicationRepo = applicationRepo;
    }

    // 공개: 기간 내 활성 프로그램 (캘린더)
    public List<ProgramResponse> findActiveBetween(LocalDate from, LocalDate to) {
        return programRepo
                .findByActiveTrueAndStartDateLessThanEqualAndEndDateGreaterThanEqual(to, from)
                .stream().map(ProgramService::toResponse).toList();
    }

    public ProgramResponse getById(Long id) {
        return toResponse(find(id));
    }

    // 공개: 특정 날짜 운영 프로그램 + 잔여 슬롯
    public List<DateAvailabilityResponse> findByDateWithAvailability(LocalDate date) {
        return programRepo
                .findByActiveTrueAndStartDateLessThanEqualAndEndDateGreaterThanEqualOrderByIdAsc(date, date)
                .stream().map(p -> {
                    int reserved = (int) applicationRepo
                            .countByProgramIdAndRequestedDateAndStatusIn(p.getId(), date, RESERVED);
                    int remaining = Math.max(0, p.getDailyApplicationLimit() - reserved);
                    return new DateAvailabilityResponse(
                            p.getId(), p.getName(), p.getDescription(),
                            p.getDailyApplicationLimit(), reserved, remaining);
                }).toList();
    }

    // 관리자 CRUD
    public List<ProgramResponse> findAll() {
        return programRepo.findAll().stream().map(ProgramService::toResponse).toList();
    }

    @Transactional
    public ProgramResponse create(ProgramRequest req) {
        Program p = new Program();
        apply(p, req);
        return toResponse(programRepo.save(p));
    }

    @Transactional
    public ProgramResponse update(Long id, ProgramRequest req) {
        Program p = find(id);
        apply(p, req);
        p.setUpdatedAt(Instant.now());
        return toResponse(p);
    }

    @Transactional
    public void delete(Long id) {
        programRepo.delete(find(id));
    }

    Program find(Long id) {
        return programRepo.findById(id)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "프로그램을 찾을 수 없습니다."));
    }

    private void apply(Program p, ProgramRequest req) {
        p.setName(req.name());
        p.setDescription(req.description());
        p.setStartDate(req.startDate());
        p.setEndDate(req.endDate());
        p.setDailyApplicationLimit(req.dailyApplicationLimit());
        p.setActive(req.active());
    }

    static ProgramResponse toResponse(Program p) {
        return new ProgramResponse(p.getId(), p.getName(), p.getDescription(),
                p.getStartDate(), p.getEndDate(), p.getDailyApplicationLimit(), p.isActive());
    }
}
