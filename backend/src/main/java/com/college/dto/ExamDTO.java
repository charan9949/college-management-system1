package com.college.dto;

import lombok.*;
import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ExamDTO {
    private Long id;
    private Long courseId;
    private String courseName;
    private String courseCode;
    private String name;
    private String examType;
    private LocalDate date;
    private Integer totalMarks;
    private Integer passingMarks;
    private String description;
}
