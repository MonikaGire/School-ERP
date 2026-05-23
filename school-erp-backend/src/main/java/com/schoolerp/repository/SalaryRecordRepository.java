package com.schoolerp.repository;

import com.schoolerp.entity.SalaryRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SalaryRecordRepository extends JpaRepository<SalaryRecord, Long> {

    List<SalaryRecord> findByMonthYearAndIsDeletedFalse(String monthYear);

    Optional<SalaryRecord> findByStaffIdAndMonthYearAndIsDeletedFalse(Long staffId, String monthYear);
}
