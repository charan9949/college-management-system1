package com.college.dto;

import lombok.*;
import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class StudentDTO {
    private Long id;
    private Long userId;
    private String name;
    private String email;
    private String rollNumber;
    private String department;
    private Integer semester;
    private Integer yearOfAdmission;
    private LocalDate dateOfBirth;
    private String phone;
    private String address;
    private String guardianName;
    private String guardianPhone;
    private String profileImage;
    private Boolean active;
}
