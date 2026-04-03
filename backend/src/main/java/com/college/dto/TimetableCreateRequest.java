package com.college.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TimetableCreateRequest {
    @NotNull(message = "Course ID is required")
    private Long courseId;

    @NotBlank(message = "Day of week is required")
    private String dayOfWeek;

    @NotNull(message = "Start time is required")
    private LocalTime startTime;

    @NotNull(message = "End time is required")
    private LocalTime endTime;

    @NotBlank(message = "Room is required")
    private String room;

    private String building;
    private Integer semester;
    private String academicYear;
}
