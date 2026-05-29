package com.example.admissions.controller.admin;

import com.example.admissions.dto.ProgramDtos.ProgramRequest;
import com.example.admissions.dto.ProgramDtos.ProgramResponse;
import com.example.admissions.service.ProgramService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/programs")
public class AdminProgramController {

    private final ProgramService service;

    public AdminProgramController(ProgramService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProgramResponse> list() {
        return service.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProgramResponse create(@Valid @RequestBody ProgramRequest req) {
        return service.create(req);
    }

    @PutMapping("/{id}")
    public ProgramResponse update(@PathVariable Long id, @Valid @RequestBody ProgramRequest req) {
        return service.update(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
