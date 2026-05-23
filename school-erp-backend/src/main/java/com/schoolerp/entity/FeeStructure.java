package com.schoolerp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "fee_structures")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FeeStructure extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "class_id")
    private SchoolClass schoolClass;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "academic_year_id", nullable = false)
    private AcademicYear academicYear;

    @Enumerated(EnumType.STRING)
    @Column(name = "fee_type", nullable = false)
    private FeeType feeType;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('ONE_TIME','MONTHLY','QUARTERLY','HALF_YEARLY','ANNUALLY') DEFAULT 'MONTHLY'")
    private Frequency frequency = Frequency.MONTHLY;

    @Column(name = "late_fee_per_day", precision = 8, scale = 2)
    private BigDecimal lateFeePerDay = BigDecimal.ZERO;

    @Column(columnDefinition = "TEXT")
    private String description;

    public enum FeeType { TUITION, TRANSPORT, HOSTEL, LIBRARY, EXAM, SPORTS, MISC, ADMISSION }
    public enum Frequency { ONE_TIME, MONTHLY, QUARTERLY, HALF_YEARLY, ANNUALLY }
}
