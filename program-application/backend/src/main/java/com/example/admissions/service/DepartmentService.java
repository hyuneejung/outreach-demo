package com.example.admissions.service;

import com.example.admissions.domain.Department;
import com.example.admissions.dto.DepartmentDtos.DepartmentRequest;
import com.example.admissions.dto.DepartmentDtos.DepartmentResponse;
import com.example.admissions.exception.ApiException;
import com.example.admissions.exception.ErrorCode;
import com.example.admissions.repository.DepartmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class DepartmentService {

    private final DepartmentRepository repo;

    public DepartmentService(DepartmentRepository repo) {
        this.repo = repo;
    }

    // 공개: 활성 학과 (셀렉트용)
    public List<DepartmentResponse> findActive() {
        return repo.findByActiveTrueOrderBySortOrderAsc().stream().map(DepartmentService::toResponse).toList();
    }

    // 관리자 CRUD
    public List<DepartmentResponse> findAll() {
        return repo.findAllByOrderBySortOrderAsc().stream().map(DepartmentService::toResponse).toList();
    }

    @Transactional
    public DepartmentResponse create(DepartmentRequest req) {
        Department d = new Department();
        d.setName(req.name());
        d.setSortOrder(req.sortOrder());
        d.setActive(req.active());
        return toResponse(repo.save(d));
    }

    @Transactional
    public DepartmentResponse update(Long id, DepartmentRequest req) {
        Department d = find(id);
        d.setName(req.name());
        d.setSortOrder(req.sortOrder());
        d.setActive(req.active());
        return toResponse(d);
    }

    @Transactional
    public void delete(Long id) {
        repo.delete(find(id));
    }

    private Department find(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ApiException(ErrorCode.NOT_FOUND, "학과를 찾을 수 없습니다."));
    }

    static DepartmentResponse toResponse(Department d) {
        return new DepartmentResponse(d.getId(), d.getName(), d.getSortOrder(), d.isActive());
    }
}
