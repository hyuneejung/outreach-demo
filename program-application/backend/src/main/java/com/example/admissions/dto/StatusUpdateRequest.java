package com.example.admissions.dto;

import com.example.admissions.domain.ApplicationStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record StatusUpdateRequest(
        @NotNull ApplicationStatus status,
        @Size(max = 2000) String adminMemo
) {}
