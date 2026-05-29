package com.example.admissions.repository;

import com.example.admissions.domain.Program;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface ProgramRepository extends JpaRepository<Program, Long> {

    // 운영기간이 [from,to]와 겹치는 활성 프로그램 (캘린더용)
    List<Program> findByActiveTrueAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            LocalDate to, LocalDate from);

    // 특정 날짜에 운영되는 활성 프로그램 (start <= date <= end)
    List<Program> findByActiveTrueAndStartDateLessThanEqualAndEndDateGreaterThanEqualOrderByIdAsc(
            LocalDate date1, LocalDate date2);
}
