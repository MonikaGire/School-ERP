package com.schoolerp.repository;

import com.schoolerp.entity.LeaveApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeaveApplicationRepository extends JpaRepository<LeaveApplication, Long> {

    List<LeaveApplication> findByStaffIdAndIsDeletedFalse(Long staffId);

    List<LeaveApplication> findByStatusAndIsDeletedFalse(LeaveApplication.LeaveStatus status);
}
