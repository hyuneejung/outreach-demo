package com.example.admissions.dto;

import jakarta.validation.constraints.*;

public record DesiredDepartmentInput(
        Long departmentId,            // XOR
        @Size(max = 200) String customName,
        @NotNull @Min(1) @Max(9) Integer preferenceOrder
) {}
