package com.example.admissions.dto;

public record DateAvailabilityResponse(
        Long programId,
        String programName,
        String description,
        int dailyApplicationLimit,
        int reservedApplications,
        int remainingApplications
) {}
