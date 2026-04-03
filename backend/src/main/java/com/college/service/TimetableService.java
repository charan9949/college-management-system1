package com.college.service;

import com.college.dto.*;
import com.college.entity.*;
import com.college.exception.*;
import com.college.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TimetableService {

    private final TimetableRepository timetableRepository;
    private final CourseRepository courseRepository;

    public List<TimetableDTO> getAllTimetable() {
        return timetableRepository.findAll().stream().map(this::mapToDTO).toList();
    }

    public List<TimetableDTO> getTimetableByDay(String day) {
        return timetableRepository.findByDayOfWeek(Timetable.DayOfWeek.valueOf(day.toUpperCase()))
                .stream().map(this::mapToDTO).toList();
    }

    public List<TimetableDTO> getTimetableBySemester(Integer semester) {
        return timetableRepository.findBySemester(semester).stream().map(this::mapToDTO).toList();
    }

    public List<TimetableDTO> getTimetableByCourse(Long courseId) {
        return timetableRepository.findByCourseId(courseId).stream().map(this::mapToDTO).toList();
    }

    @Transactional
    public TimetableDTO createTimetable(TimetableCreateRequest request) {
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", request.getCourseId()));

        Timetable timetable = Timetable.builder()
                .course(course)
                .dayOfWeek(Timetable.DayOfWeek.valueOf(request.getDayOfWeek().toUpperCase()))
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .room(request.getRoom())
                .building(request.getBuilding())
                .semester(request.getSemester())
                .academicYear(request.getAcademicYear())
                .build();

        timetable = timetableRepository.save(timetable);
        return mapToDTO(timetable);
    }

    @Transactional
    public TimetableDTO updateTimetable(Long id, TimetableCreateRequest request) {
        Timetable timetable = timetableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Timetable", "id", id));

        if (!timetable.getCourse().getId().equals(request.getCourseId())) {
            Course course = courseRepository.findById(request.getCourseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Course", "id", request.getCourseId()));
            timetable.setCourse(course);
        }

        timetable.setDayOfWeek(Timetable.DayOfWeek.valueOf(request.getDayOfWeek().toUpperCase()));
        timetable.setStartTime(request.getStartTime());
        timetable.setEndTime(request.getEndTime());
        timetable.setRoom(request.getRoom());
        timetable.setBuilding(request.getBuilding());
        timetable.setSemester(request.getSemester());
        timetable.setAcademicYear(request.getAcademicYear());

        timetable = timetableRepository.save(timetable);
        return mapToDTO(timetable);
    }

    @Transactional
    public void deleteTimetable(Long id) {
        if (!timetableRepository.existsById(id)) {
            throw new ResourceNotFoundException("Timetable", "id", id);
        }
        timetableRepository.deleteById(id);
    }

    private TimetableDTO mapToDTO(Timetable t) {
        String facultyName = null;
        if (t.getCourse().getFaculty() != null) {
            facultyName = t.getCourse().getFaculty().getUser().getName();
        }
        return TimetableDTO.builder()
                .id(t.getId())
                .courseId(t.getCourse().getId())
                .courseName(t.getCourse().getName())
                .courseCode(t.getCourse().getCode())
                .facultyName(facultyName)
                .dayOfWeek(t.getDayOfWeek().name())
                .startTime(t.getStartTime())
                .endTime(t.getEndTime())
                .room(t.getRoom())
                .building(t.getBuilding())
                .semester(t.getSemester())
                .academicYear(t.getAcademicYear())
                .build();
    }
}
