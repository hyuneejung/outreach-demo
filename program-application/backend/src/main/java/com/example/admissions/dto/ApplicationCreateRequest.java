package com.example.admissions.dto;

import com.example.admissions.domain.Venue;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;

public record ApplicationCreateRequest(
        @NotNull Long programId,
        @NotNull @FutureOrPresent LocalDate requestedDate,
        @NotBlank @Size(max = 200) String schoolName,
        @NotBlank @Size(max = 100) String teacherName,
        @NotBlank @Email String teacherEmail,
        @NotBlank @Pattern(regexp = "^[0-9\\-+() ]{8,30}$") String teacherPhone,
        @NotNull @Min(1) @Max(500) Integer participantCount,

        @NotEmpty @Size(min = 1, max = 9) @Valid
        List<DesiredDepartmentInput> desiredDepartments,

        @NotBlank @Size(max = 100) String preferredTimeSlot,
        @NotNull Venue venue,
        @Size(max = 200) String venueOther,

        boolean targetGrade1,
        boolean targetGrade2,
        boolean targetGrade3,

        @Size(max = 1000) String memo
) {}
