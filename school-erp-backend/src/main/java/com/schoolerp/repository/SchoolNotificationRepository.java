package com.schoolerp.repository;

import com.schoolerp.entity.SchoolNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SchoolNotificationRepository extends JpaRepository<SchoolNotification, Long> {

    List<SchoolNotification> findByUserIdAndIsDeletedFalseOrderByCreatedAtDesc(Long userId);

    long countByUserIdAndIsReadFalseAndIsDeletedFalse(Long userId);
}
