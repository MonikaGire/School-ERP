package com.schoolerp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "hostel_allotments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class HostelAllotment extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = false)
    private HostelRoom room;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "academic_year_id", nullable = false)
    private AcademicYear academicYear;

    private LocalDate allotmentDate;
    private LocalDate vacateDate;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private AllotmentStatus status = AllotmentStatus.ACTIVE;

    private String remarks;

    public enum AllotmentStatus { ACTIVE, VACATED }
}
