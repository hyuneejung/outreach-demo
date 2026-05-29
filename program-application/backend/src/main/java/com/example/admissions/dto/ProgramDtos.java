package com.example.admissions.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public class ProgramDtos {

    public record ProgramResponse(
            Long id,
            String name,
            String description,
            LocalDate startDate,
            LocalDate endDate,
            int dailyApplicationLimit,
            boolean active
    ) {}

    public record ProgramRequest(
            @NotBlank @Size(max = 200) String name,
            @Size(max = 5000) String description,
            @NotNull LocalDate startDate,
            @NotNull LocalDate endDate,
            @NotNull @Min(1) Integer dailyApplicationLimit,
            boolean active
    ) {}
}
