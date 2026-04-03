package com.college.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ResultCreateRequest {
    @NotNull(message = "Exam ID is required")
    private Long examId;

    @NotEmpty(message = "Results are required")
    private List<ResultEntry> results;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class ResultEntry {
        @NotNull private Long studentId;
        @NotNull @Min(0) private Double marksObtained;
        private String remarks;
    }
}
