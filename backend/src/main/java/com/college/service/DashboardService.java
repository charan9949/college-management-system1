package com.college.service;

import com.college.dto.DashboardDTO;
import com.college.entity.Role;
import com.college.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final AttendanceRepository attendanceRepository;
    private final ResultRepository resultRepository;
    private final FeeRepository feeRepository;

    public DashboardDTO getAdminDashboard() {
        long totalStudents = userRepository.countByRole(Role.STUDENT);
        long totalFaculty = userRepository.countByRole(Role.FACULTY);
        long totalCourses = courseRepository.count();
        BigDecimal totalRevenue = feeRepository.getTotalRevenue();
        long totalEnrollments = enrollmentRepository.count();

        Map<String, Long> studentsByDept = new HashMap<>();
        studentsByDept.put("Computer Science", studentRepository.countByDepartment("Computer Science"));
        studentsByDept.put("Electronics", studentRepository.countByDepartment("Electronics"));
        studentsByDept.put("Mechanical", studentRepository.countByDepartment("Mechanical"));
        studentsByDept.put("Civil", studentRepository.countByDepartment("Civil"));
        studentsByDept.put("Electrical", studentRepository.countByDepartment("Electrical"));

        return DashboardDTO.builder()
                .totalStudents(totalStudents)
                .totalFaculty(totalFaculty)
                .totalCourses(totalCourses)
                .totalRevenue(totalRevenue)
                .totalEnrollments(totalEnrollments)
                .studentsByDepartment(studentsByDept)
                .build();
    }

    public DashboardDTO getFacultyDashboard(Long facultyId) {
        long assignedCourses = courseRepository.findByFacultyId(facultyId).size();

        return DashboardDTO.builder()
                .assignedCourses(assignedCourses)
                .build();
    }

    public DashboardDTO getStudentDashboard(Long studentId) {
        long enrolledCourses = enrollmentRepository.countByStudentId(studentId);

        long totalAtt = attendanceRepository.countTotalByStudent(studentId);
        double attendancePercentage = 0;
        if (totalAtt > 0) {
            long presentAtt = attendanceRepository.countPresentByStudent(studentId);
            attendancePercentage = (double) presentAtt / totalAtt * 100;
        }

        Double averageGrade = resultRepository.getAveragePercentageByStudent(studentId);
        BigDecimal feesPaid = feeRepository.getTotalPaidByStudent(studentId);
        BigDecimal feesPending = feeRepository.getTotalPendingByStudent(studentId);

        return DashboardDTO.builder()
                .enrolledCourses(enrolledCourses)
                .attendancePercentage(attendancePercentage)
                .averageGrade(averageGrade != null ? averageGrade : 0.0)
                .totalFeesPaid(feesPaid)
                .totalFeesPending(feesPending)
                .build();
    }
}
