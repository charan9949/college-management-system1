package com.college.repository;

import com.college.entity.Exam;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findByCourseId(Long courseId);
    Page<Exam> findByCourseId(Long courseId, Pageable pageable);
    List<Exam> findByDateBetween(LocalDate startDate, LocalDate endDate);
    List<Exam> findByCourseIdAndExamType(Long courseId, Exam.ExamType examType);
}
