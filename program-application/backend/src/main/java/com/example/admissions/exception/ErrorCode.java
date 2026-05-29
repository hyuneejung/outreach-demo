package com.example.admissions.exception;

import org.springframework.http.HttpStatus;

// 스펙 5절 에러 코드
public enum ErrorCode {
    VALIDATION_ERROR(HttpStatus.BAD_REQUEST),
    DUPLICATE_APPLICATION(HttpStatus.CONFLICT),
    CAPACITY_EXCEEDED(HttpStatus.CONFLICT),
    OUT_OF_RANGE(HttpStatus.CONFLICT),
    INVALID_DEPARTMENT_INPUT(HttpStatus.BAD_REQUEST),
    INVALID_VENUE_INPUT(HttpStatus.BAD_REQUEST),
    NO_TARGET_GRADE(HttpStatus.BAD_REQUEST),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED),
    NOT_FOUND(HttpStatus.NOT_FOUND);

    private final HttpStatus status;

    ErrorCode(HttpStatus status) { this.status = status; }

    public HttpStatus status() { return status; }
}
