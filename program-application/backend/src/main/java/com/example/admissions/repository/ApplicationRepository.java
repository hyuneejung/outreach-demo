package com.example.admissions.repository;

import com.example.admissions.domain.Application;
import com.example.admissions.domain.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

public interface ApplicationRepository extends JpaRepository<Application, Long> {

    // 슬롯 정원: 해당 프로그램/날짜의 유효 신청 수
    long countByProgramIdAndRequestedDateAndStatusIn(
            Long programId, LocalDate requestedDate, Collection<ApplicationStatus> statuses);

    // 중복 신청 차단 (CANCELED 제외)
    boolean existsByProgramIdAndTeacherEmailAndRequestedDateAndStatusNot(
            Long programId, String teacherEmail, LocalDate requestedDate, ApplicationStatus status);

    List<Application> findByTeacherEmailOrderByCreatedAtDesc(String teacherEmail);

    // 관리자 필터 검색 (스펙 5절: status/from/to/programId/q)
    @Query("""
            SELECT a FROM Application a
            WHERE (:status IS NULL OR a.status = :status)
              AND (:from IS NULL OR a.requestedDate >= :from)
              AND (:to IS NULL OR a.requestedDate <= :to)
              AND (:programId IS NULL OR a.programId = :programId)
              AND (:q IS NULL OR a.schoolName LIKE %:q% OR a.teacherName LIKE %:q%)
            ORDER BY a.requestedDate DESC, a.id DESC
            """)
    List<Application> search(@Param("status") ApplicationStatus status,
                             @Param("from") LocalDate from,
                             @Param("to") LocalDate to,
                             @Param("programId") Long programId,
                             @Param("q") String q);
}
