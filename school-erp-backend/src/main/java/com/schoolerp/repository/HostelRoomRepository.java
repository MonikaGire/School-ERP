package com.schoolerp.repository;

import com.schoolerp.entity.HostelRoom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface HostelRoomRepository extends JpaRepository<HostelRoom, Long> {
}
