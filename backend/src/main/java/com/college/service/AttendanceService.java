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

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    @Transactional
    public List<AttendanceDTO> markAttendance(AttendanceRequest request, String markedByEmail) {
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", request.getCourseId()));
        User markedBy = userRepository.findByEmail(markedByEmail).orElse(null);

        List<AttendanceDTO> result = new ArrayList<>();

        for (AttendanceRequest.AttendanceEntry entry : request.getRecords()) {
            Student student = studentRepository.findById(entry.getStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student", "id", entry.getStudentId()));

            Attendance attendance = Attendance.builder()
                    .student(student)
                    .course(course)
                    .date(request.getDate())
                    .status(Attendance.AttendanceStatus.valueOf(entry.getStatus().toUpperCase()))
                    .markedBy(markedBy)
                    .remarks(entry.getRemarks())
                    .build();

            attendance = attendanceRepository.save(attendance);
            result.add(mapToDTO(attendance));
        }

        return result;
    }

    public Page<AttendanceDTO> getAttendanceByCourse(Long courseId, Pageable pageable) {
        return attendanceRepository.findByCourseId(courseId, pageable).map(this::mapToDTO);
    }

    public Page<AttendanceDTO> getAttendanceByStudent(Long studentId, Pageable pageable) {
        return attendanceRepository.findByStudentId(studentId, pageable).map(this::mapToDTO);
    }

    public List<AttendanceDTO> getAttendanceByCourseAndDate(Long courseId, LocalDate date) {
        return attendanceRepository.findByCourseIdAndDate(courseId, date).stream()
                .map(this::mapToDTO).toList();
    }

    public List<AttendanceDTO> getAttendanceByStudentAndDateRange(Long studentId, LocalDate start, LocalDate end) {
        return attendanceRepository.findByStudentIdAndDateBetween(studentId, start, end).stream()
                .map(this::mapToDTO).toList();
    }

    public double getAttendancePercentage(Long studentId, Long courseId) {
        long total = attendanceRepository.countTotalByStudentAndCourse(studentId, courseId);
        if (total == 0) return 0.0;
        long present = attendanceRepository.countPresentByStudentAndCourse(studentId, courseId);
        return (double) present / total * 100;
    }

    public double getOverallAttendancePercentage(Long studentId) {
        long total = attendanceRepository.countTotalByStudent(studentId);
        if (total == 0) return 0.0;
        long present = attendanceRepository.countPresentByStudent(studentId);
        return (double) present / total * 100;
    }

    private AttendanceDTO mapToDTO(Attendance attendance) {
        return AttendanceDTO.builder()
                .id(attendance.getId())
                .studentId(attendance.getStudent().getId())
                .studentName(attendance.getStudent().getUser().getName())
                .rollNumber(attendance.getStudent().getRollNumber())
                .courseId(attendance.getCourse().getId())
                .courseName(attendance.getCourse().getName())
                .date(attendance.getDate())
                .status(attendance.getStatus().name())
                .remarks(attendance.getRemarks())
                .build();
    }
}
