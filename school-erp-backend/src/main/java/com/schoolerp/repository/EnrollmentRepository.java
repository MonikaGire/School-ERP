package com.schoolerp.repository;

import com.schoolerp.entity.Enrollment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    Optional<Enrollment> findByStudentIdAndAcademicYearIdAndIsDeletedFalse(Long studentId, Long academicYearId);

    @Query("""
        SELECT e FROM Enrollment e
        WHERE e.isDeleted = false
        AND (:academicYearId IS NULL OR e.academicYear.id = :academicYearId)
        AND (:classId IS NULL OR e.schoolClass.id = :classId)
        AND (:sectionId IS NULL OR e.section.id = :sectionId)
        AND e.status = 'ACTIVE'
        """)
    Page<Enrollment> findEnrollments(
            @Param("academicYearId") Long academicYearId,
            @Param("classId") Long classId,
            @Param("sectionId") Long sectionId,
            Pageable pageable);

    @Query("""
        SELECT COUNT(e) FROM Enrollment e
        WHERE e.section.id = :sectionId
        AND e.academicYear.id = :academicYearId
        AND e.status = 'ACTIVE'
        AND e.isDeleted = false
        """)
    long countActiveBySection(@Param("sectionId") Long sectionId, @Param("academicYearId") Long academicYearId);

    List<Enrollment> findByStudentIdAndIsDeletedFalseOrderByAcademicYearStartDateDesc(Long studentId);
}
