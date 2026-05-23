package com.schoolerp.repository;

import com.schoolerp.entity.HostelAllotment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HostelAllotmentRepository extends JpaRepository<HostelAllotment, Long> {

    List<HostelAllotment> findByAcademicYearIdAndStatusAndIsDeletedFalse(Long yearId, HostelAllotment.AllotmentStatus status);
}
