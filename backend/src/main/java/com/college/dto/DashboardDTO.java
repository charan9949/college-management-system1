package com.college.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DashboardDTO {
    // Admin dashboard
    private Long totalStudents;
    private Long totalFaculty;
    private Long totalCourses;
    private BigDecimal totalRevenue;
    private BigDecimal pendingFees;
    private Long totalEnrollments;
    private Map<String, Long> studentsByDepartment;

    // Faculty dashboard
    private Long assignedCourses;
    private Long totalStudentsInCourses;

    // Student dashboard
    private Double attendancePercentage;
    private Double averageGrade;
    private BigDecimal totalFeesPaid;
    private BigDecimal totalFeesPending;
    private Long enrolledCourses;
}
