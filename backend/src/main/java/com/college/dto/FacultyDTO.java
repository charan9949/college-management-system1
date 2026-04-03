package com.college.dto;

import lombok.*;
import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FacultyDTO {
    private Long id;
    private Long userId;
    private String name;
    private String email;
    private String employeeId;
    private String department;
    private String designation;
    private String qualification;
    private Integer experienceYears;
    private String phone;
    private LocalDate dateOfJoining;
    private String profileImage;
    private Boolean active;
}
