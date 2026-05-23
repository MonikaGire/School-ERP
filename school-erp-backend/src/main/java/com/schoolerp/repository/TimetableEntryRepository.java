package com.schoolerp.repository;

import com.schoolerp.entity.TimetableEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TimetableEntryRepository extends JpaRepository<TimetableEntry, Long> {

    List<TimetableEntry> findBySectionIdAndAcademicYearIdAndIsDeletedFalse(Long sectionId, Long yearId);

    List<TimetableEntry> findByStaffIdAndAcademicYearIdAndIsDeletedFalse(Long staffId, Long yearId);
}
