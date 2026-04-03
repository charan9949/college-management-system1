package com.college.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AttendanceRequest {
    @NotNull(message = "Course ID is required")
    private Long courseId;

    @NotNull(message = "Date is required")
    private LocalDate date;

    @NotEmpty(message = "Attendance records are required")
    private List<AttendanceEntry> records;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class AttendanceEntry {
        @NotNull private Long studentId;
        @NotBlank private String status;
        private String remarks;
    }
}
