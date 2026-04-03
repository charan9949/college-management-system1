package com.college.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CourseCreateRequest {
    @NotBlank(message = "Course code is required")
    private String code;

    @NotBlank(message = "Course name is required")
    private String name;

    @NotBlank(message = "Department is required")
    private String department;

    @NotNull(message = "Credits required")
    @Min(1) @Max(6)
    private Integer credits;

    @NotNull(message = "Semester is required")
    @Min(1) @Max(8)
    private Integer semester;

    private String description;
    private Long facultyId;
    private Integer maxStudents;
}
