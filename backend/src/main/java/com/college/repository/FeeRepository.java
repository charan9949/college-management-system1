package com.college.repository;

import com.college.entity.Fee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;

@Repository
public interface FeeRepository extends JpaRepository<Fee, Long> {
    List<Fee> findByStudentId(Long studentId);
    Page<Fee> findByStudentId(Long studentId, Pageable pageable);
    Page<Fee> findByStatus(Fee.FeeStatus status, Pageable pageable);
    List<Fee> findByStudentIdAndStatus(Long studentId, Fee.FeeStatus status);

    @Query("SELECT COALESCE(SUM(f.amount), 0) FROM Fee f WHERE f.status = 'PAID'")
    BigDecimal getTotalRevenue();

    @Query("SELECT COALESCE(SUM(f.amount), 0) FROM Fee f WHERE f.student.id = :studentId AND f.status = 'PAID'")
    BigDecimal getTotalPaidByStudent(@Param("studentId") Long studentId);

    @Query("SELECT COALESCE(SUM(f.amount), 0) FROM Fee f WHERE f.student.id = :studentId AND f.status = 'PENDING'")
    BigDecimal getTotalPendingByStudent(@Param("studentId") Long studentId);
}
