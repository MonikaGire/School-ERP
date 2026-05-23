package com.schoolerp.repository;

import com.schoolerp.entity.SchoolClass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ClassRepository extends JpaRepository<SchoolClass, Long> {
    List<SchoolClass> findAllByIsDeletedFalseOrderByNumericValueAscNameAsc();
    boolean existsByNameAndIsDeletedFalse(String name);
}
