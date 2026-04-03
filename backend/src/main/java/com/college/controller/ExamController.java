package com.college.controller;

import com.college.dto.*;
import com.college.service.ExamService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exams")
@RequiredArgsConstructor
public class ExamController {

    private final ExamService examService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<ExamDTO>>> getAllExams(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(examService.getAllExams(pageable)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ExamDTO>> getExamById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(examService.getExamById(id)));
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<ApiResponse<List<ExamDTO>>> getExamsByCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(ApiResponse.success(examService.getExamsByCourse(courseId)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public ResponseEntity<ApiResponse<ExamDTO>> createExam(@Valid @RequestBody ExamCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Exam created successfully", examService.createExam(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public ResponseEntity<ApiResponse<ExamDTO>> updateExam(@PathVariable Long id, @Valid @RequestBody ExamCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Exam updated successfully", examService.updateExam(id, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteExam(@PathVariable Long id) {
        examService.deleteExam(id);
        return ResponseEntity.ok(ApiResponse.success("Exam deleted successfully", null));
    }

    @PostMapping("/results")
    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public ResponseEntity<ApiResponse<List<ResultDTO>>> submitResults(@Valid @RequestBody ResultCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Results submitted successfully", examService.submitResults(request)));
    }

    @GetMapping("/results/exam/{examId}")
    public ResponseEntity<ApiResponse<List<ResultDTO>>> getResultsByExam(@PathVariable Long examId) {
        return ResponseEntity.ok(ApiResponse.success(examService.getResultsByExam(examId)));
    }

    @GetMapping("/results/student/{studentId}")
    public ResponseEntity<ApiResponse<Page<ResultDTO>>> getResultsByStudent(
            @PathVariable Long studentId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(examService.getResultsByStudent(studentId, pageable)));
    }
}
