package com.college.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CourseDTO {
    private Long id;
    private String code;
    private String name;
    private String department;
    private Integer credits;
    private Integer semester;
    private String description;
    private Long facultyId;
    private String facultyName;
    private Integer maxStudents;
    private Integer enrolledCount;
    private Boolean active;
}
