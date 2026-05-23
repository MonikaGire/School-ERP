package com.schoolerp.repository;

import com.schoolerp.entity.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    List<Subject> findAllByIsDeletedFalseOrderByNameAsc();
    List<Subject> findAllBySchoolClassIdAndIsDeletedFalse(Long classId);
    boolean existsByCodeAndIsDeletedFalse(String code);
}
