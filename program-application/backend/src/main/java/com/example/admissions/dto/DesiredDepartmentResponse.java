package com.example.admissions.dto;

public record DesiredDepartmentResponse(
        Long departmentId,
        String name,        // 마스터 이름 또는 customName
        boolean custom,
        int preferenceOrder
) {}
