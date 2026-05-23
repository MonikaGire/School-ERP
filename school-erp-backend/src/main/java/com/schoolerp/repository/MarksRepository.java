package com.schoolerp.repository;

import com.schoolerp.entity.Marks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MarksRepository extends JpaRepository<Marks, Long> {

    List<Marks> findByExamScheduleIdAndIsDeletedFalse(Long scheduleId);

    List<Marks> findByStudentIdAndIsDeletedFalse(Long studentId);

    Optional<Marks> findByExamScheduleIdAndStudentIdAndIsDeletedFalse(Long scheduleId, Long studentId);
}
