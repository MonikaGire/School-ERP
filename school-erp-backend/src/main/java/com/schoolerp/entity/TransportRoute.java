package com.schoolerp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "transport_routes")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TransportRoute extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String routeName;

    @Column(unique = true)
    private String routeCode;

    private String startPoint;
    private String endPoint;
    private BigDecimal distanceKm;
    private BigDecimal monthlyFee;
}
