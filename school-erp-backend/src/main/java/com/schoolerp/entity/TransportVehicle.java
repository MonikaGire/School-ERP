package com.schoolerp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "transport_vehicles")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TransportVehicle extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String vehicleNumber;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private VehicleType vehicleType = VehicleType.BUS;

    private Integer capacity;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "route_id")
    private TransportRoute route;

    private String driverName;
    private String driverPhone;
    private String driverLicense;
    private String conductorName;
    private String conductorPhone;
    private LocalDate insuranceExpiry;
    private LocalDate fitnessExpiry;

    public enum VehicleType { BUS, VAN, AUTO }
}
