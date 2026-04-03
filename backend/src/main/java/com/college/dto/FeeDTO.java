package com.college.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FeeDTO {
    private Long id;
    private Long studentId;
    private String studentName;
    private String rollNumber;
    private String feeType;
    private BigDecimal amount;
    private LocalDate dueDate;
    private LocalDate paidDate;
    private String status;
    private String transactionId;
    private String paymentMethod;
    private String receiptNumber;
    private String remarks;
}
