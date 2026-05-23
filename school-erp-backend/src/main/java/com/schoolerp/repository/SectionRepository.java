package com.schoolerp.repository;

import com.schoolerp.entity.Section;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SectionRepository extends JpaRepository<Section, Long> {
    List<Section> findAllBySchoolClassIdAndAcademicYearIdAndIsDeletedFalse(Long classId, Long academicYearId);
    List<Section> findAllByAcademicYearIdAndIsDeletedFalse(Long academicYearId);
    boolean existsBySchoolClassIdAndNameAndAcademicYearIdAndIsDeletedFalse(Long classId, String name, Long academicYearId);
}
