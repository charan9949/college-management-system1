package com.college.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ResultDTO {
    private Long id;
    private Long examId;
    private String examName;
    private String examType;
    private Long studentId;
    private String studentName;
    private String rollNumber;
    private String courseName;
    private Double marksObtained;
    private Integer totalMarks;
    private Double percentage;
    private String grade;
    private String remarks;
}
