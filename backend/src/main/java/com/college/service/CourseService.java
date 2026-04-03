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

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final FacultyRepository facultyRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final StudentRepository studentRepository;

    public Page<CourseDTO> getAllCourses(String search, Pageable pageable) {
        Page<Course> courses;
        if (search != null && !search.isEmpty()) {
            courses = courseRepository.searchCourses(search, pageable);
        } else {
            courses = courseRepository.findAll(pageable);
        }
        return courses.map(this::mapToDTO);
    }

    public CourseDTO getCourseById(Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", id));
        return mapToDTO(course);
    }

    public List<CourseDTO> getCoursesByFacultyId(Long facultyId) {
        return courseRepository.findByFacultyId(facultyId).stream()
                .map(this::mapToDTO).collect(Collectors.toList());
    }

    @Transactional
    public CourseDTO createCourse(CourseCreateRequest request) {
        if (courseRepository.existsByCode(request.getCode())) {
            throw new DuplicateResourceException("Course code already exists: " + request.getCode());
        }

        Course course = Course.builder()
                .code(request.getCode())
                .name(request.getName())
                .department(request.getDepartment())
                .credits(request.getCredits())
                .semester(request.getSemester())
                .description(request.getDescription())
                .maxStudents(request.getMaxStudents() != null ? request.getMaxStudents() : 60)
                .active(true)
                .build();

        if (request.getFacultyId() != null) {
            Faculty faculty = facultyRepository.findById(request.getFacultyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", request.getFacultyId()));
            course.setFaculty(faculty);
        }

        course = courseRepository.save(course);
        return mapToDTO(course);
    }

    @Transactional
    public CourseDTO updateCourse(Long id, CourseCreateRequest request) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", id));

        course.setName(request.getName());
        course.setDepartment(request.getDepartment());
        course.setCredits(request.getCredits());
        course.setSemester(request.getSemester());
        course.setDescription(request.getDescription());
        if (request.getMaxStudents() != null) course.setMaxStudents(request.getMaxStudents());

        if (request.getFacultyId() != null) {
            Faculty faculty = facultyRepository.findById(request.getFacultyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", request.getFacultyId()));
            course.setFaculty(faculty);
        } else {
            course.setFaculty(null);
        }

        course = courseRepository.save(course);
        return mapToDTO(course);
    }

    @Transactional
    public void deleteCourse(Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", id));
        courseRepository.delete(course);
    }

    @Transactional
    public void enrollStudent(Long courseId, Long studentId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", courseId));
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        if (enrollmentRepository.existsByStudentIdAndCourseId(studentId, courseId)) {
            throw new DuplicateResourceException("Student already enrolled in this course");
        }

        long enrolled = enrollmentRepository.countByCourseId(courseId);
        if (enrolled >= course.getMaxStudents()) {
            throw new IllegalArgumentException("Course is full. Max capacity: " + course.getMaxStudents());
        }

        Enrollment enrollment = Enrollment.builder()
                .student(student)
                .course(course)
                .status(Enrollment.EnrollmentStatus.ACTIVE)
                .build();
        enrollmentRepository.save(enrollment);
    }

    @Transactional
    public void dropStudent(Long courseId, Long studentId) {
        Enrollment enrollment = enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found"));
        enrollment.setStatus(Enrollment.EnrollmentStatus.DROPPED);
        enrollmentRepository.save(enrollment);
    }

    private CourseDTO mapToDTO(Course course) {
        long enrolledCount = enrollmentRepository.countByCourseId(course.getId());
        return CourseDTO.builder()
                .id(course.getId())
                .code(course.getCode())
                .name(course.getName())
                .department(course.getDepartment())
                .credits(course.getCredits())
                .semester(course.getSemester())
                .description(course.getDescription())
                .facultyId(course.getFaculty() != null ? course.getFaculty().getId() : null)
                .facultyName(course.getFaculty() != null ? course.getFaculty().getUser().getName() : null)
                .maxStudents(course.getMaxStudents())
                .enrolledCount((int) enrolledCount)
                .active(course.getActive())
                .build();
    }
}
