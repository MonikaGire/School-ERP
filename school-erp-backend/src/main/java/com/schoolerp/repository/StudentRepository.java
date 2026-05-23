package com.schoolerp.repository;

import com.schoolerp.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByAdmissionNumberAndIsDeletedFalse(String admissionNumber);

    boolean existsByAdmissionNumber(String admissionNumber);

    @Query("""
        SELECT s FROM Student s
        WHERE s.isDeleted = false
        AND (:search IS NULL OR LOWER(s.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
             OR LOWER(s.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
             OR LOWER(s.admissionNumber) LIKE LOWER(CONCAT('%', :search, '%')))
        AND (:status IS NULL OR s.status = :status)
        ORDER BY s.firstName, s.lastName
        """)
    Page<Student> searchStudents(
            @Param("search") String search,
            @Param("status") Student.Status status,
            Pageable pageable);

    @Query("""
        SELECT s FROM Student s
        JOIN Enrollment e ON e.student = s
        WHERE e.schoolClass.id = :classId
        AND e.section.id = :sectionId
        AND e.academicYear.id = :academicYearId
        AND e.status = 'ACTIVE'
        AND s.isDeleted = false
        ORDER BY e.rollNumber
        """)
    Page<Student> findByClassSectionYear(
            @Param("classId") Long classId,
            @Param("sectionId") Long sectionId,
            @Param("academicYearId") Long academicYearId,
            Pageable pageable);
}
