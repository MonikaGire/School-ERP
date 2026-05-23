package com.schoolerp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "book_issues")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BookIssue extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id", nullable = false)
    private LibraryBook book;

    @Enumerated(EnumType.STRING)
    @Column(name = "borrower_type", nullable = false)
    private BorrowerType borrowerType;

    @Column(name = "borrower_id", nullable = false)
    private Long borrowerId;

    private LocalDate issueDate;
    private LocalDate dueDate;
    private LocalDate returnDate;

    @Builder.Default
    private BigDecimal fineAmount = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "fine_paid")
    private boolean finePaid = false;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private IssueStatus status = IssueStatus.ISSUED;

    private String remarks;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "issued_by")
    private Staff issuedBy;

    public enum BorrowerType { STUDENT, STAFF }
    public enum IssueStatus { ISSUED, RETURNED, OVERDUE, LOST }
}
