package com.college.repository;

import com.college.entity.Timetable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TimetableRepository extends JpaRepository<Timetable, Long> {
    List<Timetable> findByCourseId(Long courseId);
    List<Timetable> findByDayOfWeek(Timetable.DayOfWeek dayOfWeek);
    List<Timetable> findBySemester(Integer semester);
    List<Timetable> findByDayOfWeekAndSemester(Timetable.DayOfWeek dayOfWeek, Integer semester);
    List<Timetable> findByRoom(String room);
}
