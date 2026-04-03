package com.college.controller;

import com.college.dto.*;
import com.college.entity.User;
import com.college.repository.UserRepository;
import com.college.repository.StudentRepository;
import com.college.repository.FacultyRepository;
import com.college.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<DashboardDTO>> getDashboard(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElseThrow();

        DashboardDTO dashboard;
        switch (user.getRole()) {
            case ADMIN -> dashboard = dashboardService.getAdminDashboard();
            case FACULTY -> {
                var faculty = facultyRepository.findByUserId(user.getId()).orElseThrow();
                dashboard = dashboardService.getFacultyDashboard(faculty.getId());
            }
            case STUDENT -> {
                var student = studentRepository.findByUserId(user.getId()).orElseThrow();
                dashboard = dashboardService.getStudentDashboard(student.getId());
            }
            default -> dashboard = new DashboardDTO();
        }

        return ResponseEntity.ok(ApiResponse.success(dashboard));
    }

    @GetMapping("/admin")
    public ResponseEntity<ApiResponse<DashboardDTO>> getAdminDashboard() {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getAdminDashboard()));
    }
}
