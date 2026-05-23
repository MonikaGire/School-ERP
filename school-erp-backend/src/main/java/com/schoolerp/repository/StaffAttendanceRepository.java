package com.schoolerp.repository;

import com.schoolerp.entity.StaffAttendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface StaffAttendanceRepository extends JpaRepository<StaffAttendance, Long> {

    List<StaffAttendance> findByAttendanceDateAndIsDeletedFalse(LocalDate date);

    Optional<StaffAttendance> findByStaffIdAndAttendanceDateAndIsDeletedFalse(Long staffId, LocalDate date);
}
