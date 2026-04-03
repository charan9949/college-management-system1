package com.college.repository;

import com.college.entity.Faculty;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface FacultyRepository extends JpaRepository<Faculty, Long> {
    Optional<Faculty> findByUserId(Long userId);
    Optional<Faculty> findByEmployeeId(String employeeId);
    boolean existsByEmployeeId(String employeeId);
    Page<Faculty> findByDepartment(String department, Pageable pageable);

    @Query("SELECT f FROM Faculty f JOIN f.user u WHERE " +
           "LOWER(u.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(f.employeeId) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(f.department) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Faculty> searchFaculty(@Param("search") String search, Pageable pageable);

    long countByDepartment(String department);
}
