package com.schoolerp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "hostel_rooms")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class HostelRoom extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String roomNumber;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private RoomType roomType = RoomType.DOUBLE;

    private Integer floor;
    private String block;
    private Integer capacity;

    @Builder.Default
    private Integer occupied = 0;

    private BigDecimal monthlyFee;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private RoomStatus status = RoomStatus.AVAILABLE;

    public enum RoomType { SINGLE, DOUBLE, TRIPLE, DORMITORY }
    public enum RoomStatus { AVAILABLE, FULL, MAINTENANCE }
}
