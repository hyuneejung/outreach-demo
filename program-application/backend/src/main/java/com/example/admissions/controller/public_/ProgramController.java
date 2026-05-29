package com.example.admissions.controller.public_;

import com.example.admissions.dto.DateAvailabilityResponse;
import com.example.admissions.dto.ProgramDtos.ProgramResponse;
import com.example.admissions.service.ProgramService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/programs")
public class ProgramController {

    private final ProgramService service;

    public ProgramController(ProgramService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProgramResponse> list(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.findActiveBetween(from, to);
    }

    @GetMapping("/by-date")
    public List<DateAvailabilityResponse> byDate(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return service.findByDateWithAvailability(date);
    }

    @GetMapping("/{id}")
    public ProgramResponse get(@PathVariable Long id) {
        return service.getById(id);
    }
}
