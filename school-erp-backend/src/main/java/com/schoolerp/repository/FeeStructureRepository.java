package com.schoolerp.repository;

import com.schoolerp.entity.FeeStructure;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeeStructureRepository extends JpaRepository<FeeStructure, Long> {

    List<FeeStructure> findByAcademicYearIdAndIsDeletedFalse(Long yearId);
}
