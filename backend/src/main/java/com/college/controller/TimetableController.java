package com.college.controller;

import com.college.dto.*;
import com.college.service.TimetableService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/timetable")
@RequiredArgsConstructor
public class TimetableController {

    private final TimetableService timetableService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<TimetableDTO>>> getAllTimetable() {
        return ResponseEntity.ok(ApiResponse.success(timetableService.getAllTimetable()));
    }

    @GetMapping("/day/{day}")
    public ResponseEntity<ApiResponse<List<TimetableDTO>>> getTimetableByDay(@PathVariable String day) {
        return ResponseEntity.ok(ApiResponse.success(timetableService.getTimetableByDay(day)));
    }

    @GetMapping("/semester/{semester}")
    public ResponseEntity<ApiResponse<List<TimetableDTO>>> getTimetableBySemester(@PathVariable Integer semester) {
        return ResponseEntity.ok(ApiResponse.success(timetableService.getTimetableBySemester(semester)));
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<ApiResponse<List<TimetableDTO>>> getTimetableByCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(ApiResponse.success(timetableService.getTimetableByCourse(courseId)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TimetableDTO>> createTimetable(@Valid @RequestBody TimetableCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Timetable slot created", timetableService.createTimetable(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TimetableDTO>> updateTimetable(@PathVariable Long id, @Valid @RequestBody TimetableCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Timetable updated", timetableService.updateTimetable(id, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteTimetable(@PathVariable Long id) {
        timetableService.deleteTimetable(id);
        return ResponseEntity.ok(ApiResponse.success("Timetable slot deleted", null));
    }
}
