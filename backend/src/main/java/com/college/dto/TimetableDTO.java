package com.college.dto;

import lombok.*;
import java.time.LocalTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TimetableDTO {
    private Long id;
    private Long courseId;
    private String courseName;
    private String courseCode;
    private String facultyName;
    private String dayOfWeek;
    private LocalTime startTime;
    private LocalTime endTime;
    private String room;
    private String building;
    private Integer semester;
    private String academicYear;
}
