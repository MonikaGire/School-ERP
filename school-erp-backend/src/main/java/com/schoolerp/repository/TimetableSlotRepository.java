package com.schoolerp.repository;

import com.schoolerp.entity.TimetableSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TimetableSlotRepository extends JpaRepository<TimetableSlot, Long> {
}
