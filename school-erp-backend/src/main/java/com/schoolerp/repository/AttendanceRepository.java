package com.schoolerp.repository;

import com.schoolerp.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findBySectionIdAndAttendanceDateAndIsDeletedFalse(Long sectionId, LocalDate date);

    List<Attendance> findByStudentIdAndAttendanceDateBetweenAndIsDeletedFalse(Long studentId, LocalDate from, LocalDate to);
}
