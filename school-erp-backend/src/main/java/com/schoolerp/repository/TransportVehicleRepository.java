package com.schoolerp.repository;

import com.schoolerp.entity.TransportVehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TransportVehicleRepository extends JpaRepository<TransportVehicle, Long> {
}
