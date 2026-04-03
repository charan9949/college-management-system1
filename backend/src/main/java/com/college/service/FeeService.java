package com.college.service;

import com.college.dto.*;
import com.college.entity.*;
import com.college.exception.*;
import com.college.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FeeService {

    private final FeeRepository feeRepository;
    private final StudentRepository studentRepository;

    public Page<FeeDTO> getAllFees(Pageable pageable) {
        return feeRepository.findAll(pageable).map(this::mapToDTO);
    }

    public Page<FeeDTO> getFeesByStudent(Long studentId, Pageable pageable) {
        return feeRepository.findByStudentId(studentId, pageable).map(this::mapToDTO);
    }

    public Page<FeeDTO> getFeesByStatus(String status, Pageable pageable) {
        return feeRepository.findByStatus(Fee.FeeStatus.valueOf(status.toUpperCase()), pageable).map(this::mapToDTO);
    }

    @Transactional
    public FeeDTO createFee(FeeCreateRequest request) {
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", request.getStudentId()));

        Fee fee = Fee.builder()
                .student(student)
                .feeType(Fee.FeeType.valueOf(request.getFeeType().toUpperCase()))
                .amount(request.getAmount())
                .dueDate(request.getDueDate())
                .status(Fee.FeeStatus.PENDING)
                .remarks(request.getRemarks())
                .build();

        fee = feeRepository.save(fee);
        return mapToDTO(fee);
    }

    @Transactional
    public FeeDTO payFee(Long feeId, String paymentMethod) {
        Fee fee = feeRepository.findById(feeId)
                .orElseThrow(() -> new ResourceNotFoundException("Fee", "id", feeId));

        fee.setStatus(Fee.FeeStatus.PAID);
        fee.setPaidDate(LocalDate.now());
        fee.setPaymentMethod(paymentMethod);
        fee.setTransactionId(UUID.randomUUID().toString().substring(0, 12).toUpperCase());
        fee.setReceiptNumber("RCP-" + System.currentTimeMillis());

        fee = feeRepository.save(fee);
        return mapToDTO(fee);
    }

    @Transactional
    public void deleteFee(Long id) {
        if (!feeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Fee", "id", id);
        }
        feeRepository.deleteById(id);
    }

    public BigDecimal getTotalRevenue() {
        return feeRepository.getTotalRevenue();
    }

    public BigDecimal getTotalPaidByStudent(Long studentId) {
        return feeRepository.getTotalPaidByStudent(studentId);
    }

    public BigDecimal getTotalPendingByStudent(Long studentId) {
        return feeRepository.getTotalPendingByStudent(studentId);
    }

    private FeeDTO mapToDTO(Fee fee) {
        return FeeDTO.builder()
                .id(fee.getId())
                .studentId(fee.getStudent().getId())
                .studentName(fee.getStudent().getUser().getName())
                .rollNumber(fee.getStudent().getRollNumber())
                .feeType(fee.getFeeType().name())
                .amount(fee.getAmount())
                .dueDate(fee.getDueDate())
                .paidDate(fee.getPaidDate())
                .status(fee.getStatus().name())
                .transactionId(fee.getTransactionId())
                .paymentMethod(fee.getPaymentMethod())
                .receiptNumber(fee.getReceiptNumber())
                .remarks(fee.getRemarks())
                .build();
    }
}
