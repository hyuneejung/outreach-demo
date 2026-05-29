package com.example.admissions.dto;

import jakarta.validation.constraints.*;

public class DepartmentDtos {

    public record DepartmentResponse(
            Long id,
            String name,
            int sortOrder,
            boolean active
    ) {}

    public record DepartmentRequest(
            @NotBlank @Size(max = 100) String name,
            int sortOrder,
            boolean active
    ) {}
}
