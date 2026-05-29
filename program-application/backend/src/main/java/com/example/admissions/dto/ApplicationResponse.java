package com.example.admissions.dto;

import com.example.admissions.domain.ApplicationStatus;
import com.example.admissions.domain.Venue;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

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
