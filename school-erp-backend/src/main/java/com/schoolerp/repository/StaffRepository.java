package com.schoolerp.repository;

import com.schoolerp.entity.Staff;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StaffRepository extends JpaRepository<Staff, Long> {

    Optional<Staff> findByEmployeeCodeAndIsDeletedFalse(String employeeCode);

    boolean existsByEmployeeCode(String employeeCode);

    @Query("""
        SELECT s FROM Staff s
        WHERE s.isDeleted = false
        AND (:search IS NULL OR LOWER(s.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
             OR LOWER(s.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
             OR LOWER(s.employeeCode) LIKE LOWER(CONCAT('%', :search, '%')))
        AND (:staffType IS NULL OR s.staffType = :staffType)
        AND (:department IS NULL OR s.department = :department)
        ORDER BY s.firstName, s.lastName
        """)
    Page<Staff> searchStaff(
            @Param("search") String search,
            @Param("staffType") Staff.StaffType staffType,
            @Param("department") String department,
            Pageable pageable);
}
