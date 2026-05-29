package com.example.admissions.repository;

import com.example.admissions.domain.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
    List<Department> findByActiveTrueOrderBySortOrderAsc();
    List<Department> findAllByOrderBySortOrderAsc();
    boolean existsByIdAndActiveTrue(Long id);
}
