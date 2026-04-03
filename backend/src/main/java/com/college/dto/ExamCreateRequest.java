package com.college.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ExamCreateRequest {
    @NotNull(message = "Course ID is required")
    private Long courseId;

    @NotBlank(message = "Exam name is required")
    private String name;

    @NotBlank(message = "Exam type is required")
    private String examType;

    @NotNull(message = "Date is required")
    private LocalDate date;

    @NotNull(message = "Total marks is required")
    @Min(1)
    private Integer totalMarks;

    @NotNull(message = "Passing marks is required")
    @Min(0)
    private Integer passingMarks;

    private String description;
}
