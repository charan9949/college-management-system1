package com.college.controller;

import com.college.dto.*;
import com.college.service.AttendanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    @PostMapping("/mark")
    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public ResponseEntity<ApiResponse<List<AttendanceDTO>>> markAttendance(
            @Valid @RequestBody AttendanceRequest request, Authentication authentication) {
        List<AttendanceDTO> result = attendanceService.markAttendance(request, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Attendance marked successfully", result));
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<ApiResponse<Page<AttendanceDTO>>> getAttendanceByCourse(
            @PathVariable Long courseId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getAttendanceByCourse(courseId, pageable)));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<ApiResponse<Page<AttendanceDTO>>> getAttendanceByStudent(
            @PathVariable Long studentId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getAttendanceByStudent(studentId, pageable)));
    }

    @GetMapping("/course/{courseId}/date/{date}")
    public ResponseEntity<ApiResponse<List<AttendanceDTO>>> getByDateAndCourse(
            @PathVariable Long courseId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getAttendanceByCourseAndDate(courseId, date)));
    }

    @GetMapping("/student/{studentId}/range")
    public ResponseEntity<ApiResponse<List<AttendanceDTO>>> getByStudentAndRange(
            @PathVariable Long studentId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getAttendanceByStudentAndDateRange(studentId, startDate, endDate)));
    }

    @GetMapping("/percentage/{studentId}/{courseId}")
    public ResponseEntity<ApiResponse<Double>> getAttendancePercentage(
            @PathVariable Long studentId, @PathVariable Long courseId) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getAttendancePercentage(studentId, courseId)));
    }

    @GetMapping("/percentage/{studentId}")
    public ResponseEntity<ApiResponse<Double>> getOverallPercentage(@PathVariable Long studentId) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getOverallAttendancePercentage(studentId)));
    }
}
