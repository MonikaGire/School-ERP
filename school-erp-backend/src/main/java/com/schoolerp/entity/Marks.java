package com.schoolerp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "marks",
    uniqueConstraints = @UniqueConstraint(columnNames = {"exam_schedule_id", "student_id"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Marks extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_schedule_id", nullable = false)
    private ExamSchedule examSchedule;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(name = "marks_obtained", precision = 5, scale = 2)
    private BigDecimal marksObtained;

    @Column(name = "practical_marks", precision = 5, scale = 2)
    private BigDecimal practicalMarks = BigDecimal.ZERO;

    @Column(length = 5)
    private String grade;

    @Column(length = 255)
    private String remarks;

    @Column(name = "is_absent", columnDefinition = "TINYINT(1) DEFAULT 0")
    private boolean isAbsent = false;

    @Column(name = "is_exempted", columnDefinition = "TINYINT(1) DEFAULT 0")
    private boolean isExempted = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "entered_by")
    private Staff enteredBy;
}
