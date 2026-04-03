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

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExamService {

    private final ExamRepository examRepository;
    private final ResultRepository resultRepository;
    private final CourseRepository courseRepository;
    private final StudentRepository studentRepository;

    public Page<ExamDTO> getAllExams(Pageable pageable) {
        return examRepository.findAll(pageable).map(this::mapToExamDTO);
    }

    public ExamDTO getExamById(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exam", "id", id));
        return mapToExamDTO(exam);
    }

    public List<ExamDTO> getExamsByCourse(Long courseId) {
        return examRepository.findByCourseId(courseId).stream()
                .map(this::mapToExamDTO).toList();
    }

    @Transactional
    public ExamDTO createExam(ExamCreateRequest request) {
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", request.getCourseId()));

        Exam exam = Exam.builder()
                .course(course)
                .name(request.getName())
                .examType(Exam.ExamType.valueOf(request.getExamType().toUpperCase()))
                .date(request.getDate())
                .totalMarks(request.getTotalMarks())
                .passingMarks(request.getPassingMarks())
                .description(request.getDescription())
                .build();

        exam = examRepository.save(exam);
        return mapToExamDTO(exam);
    }

    @Transactional
    public ExamDTO updateExam(Long id, ExamCreateRequest request) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exam", "id", id));

        exam.setName(request.getName());
        exam.setExamType(Exam.ExamType.valueOf(request.getExamType().toUpperCase()));
        exam.setDate(request.getDate());
        exam.setTotalMarks(request.getTotalMarks());
        exam.setPassingMarks(request.getPassingMarks());
        exam.setDescription(request.getDescription());

        exam = examRepository.save(exam);
        return mapToExamDTO(exam);
    }

    @Transactional
    public void deleteExam(Long id) {
        if (!examRepository.existsById(id)) {
            throw new ResourceNotFoundException("Exam", "id", id);
        }
        examRepository.deleteById(id);
    }

    @Transactional
    public List<ResultDTO> submitResults(ResultCreateRequest request) {
        Exam exam = examRepository.findById(request.getExamId())
                .orElseThrow(() -> new ResourceNotFoundException("Exam", "id", request.getExamId()));

        List<ResultDTO> resultDTOs = new ArrayList<>();

        for (ResultCreateRequest.ResultEntry entry : request.getResults()) {
            Student student = studentRepository.findById(entry.getStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student", "id", entry.getStudentId()));

            Result result = resultRepository.findByExamIdAndStudentId(exam.getId(), student.getId())
                    .orElse(Result.builder().exam(exam).student(student).build());

            result.setMarksObtained(entry.getMarksObtained());
            result.setRemarks(entry.getRemarks());

            result = resultRepository.save(result);
            resultDTOs.add(mapToResultDTO(result));
        }

        return resultDTOs;
    }

    public List<ResultDTO> getResultsByExam(Long examId) {
        return resultRepository.findByExamId(examId).stream()
                .map(this::mapToResultDTO).toList();
    }

    public Page<ResultDTO> getResultsByStudent(Long studentId, Pageable pageable) {
        return resultRepository.findByStudentId(studentId, pageable).map(this::mapToResultDTO);
    }

    private ExamDTO mapToExamDTO(Exam exam) {
        return ExamDTO.builder()
                .id(exam.getId())
                .courseId(exam.getCourse().getId())
                .courseName(exam.getCourse().getName())
                .courseCode(exam.getCourse().getCode())
                .name(exam.getName())
                .examType(exam.getExamType().name())
                .date(exam.getDate())
                .totalMarks(exam.getTotalMarks())
                .passingMarks(exam.getPassingMarks())
                .description(exam.getDescription())
                .build();
    }

    private ResultDTO mapToResultDTO(Result result) {
        return ResultDTO.builder()
                .id(result.getId())
                .examId(result.getExam().getId())
                .examName(result.getExam().getName())
                .examType(result.getExam().getExamType().name())
                .studentId(result.getStudent().getId())
                .studentName(result.getStudent().getUser().getName())
                .rollNumber(result.getStudent().getRollNumber())
                .courseName(result.getExam().getCourse().getName())
                .marksObtained(result.getMarksObtained())
                .totalMarks(result.getExam().getTotalMarks())
                .percentage(result.getPercentage())
                .grade(result.getGrade())
                .remarks(result.getRemarks())
                .build();
    }
}
