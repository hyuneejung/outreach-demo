package com.example.admissions.controller.public_;

import com.example.admissions.dto.ApplicationCreateRequest;
import com.example.admissions.dto.ApplicationResponse;
import com.example.admissions.service.ApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService service;

    public ApplicationController(ApplicationService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApplicationResponse create(@Valid @RequestBody ApplicationCreateRequest req) {
        return service.create(req);
    }

    @GetMapping
    public List<ApplicationResponse> myList(@RequestParam String email) {
        return service.findByEmail(email);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancel(@PathVariable Long id, @RequestParam String email) {
        service.cancel(id, email);
    }
}
