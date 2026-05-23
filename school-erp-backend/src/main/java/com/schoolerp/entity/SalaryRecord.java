package com.schoolerp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "salary_structures",
    uniqueConstraints = @UniqueConstraint(columnNames = {"staff_id", "month_year"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SalaryRecord extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "staff_id", nullable = false)
    private Staff staff;

    @Column(name = "month_year", nullable = false)
    private String monthYear;

    private BigDecimal basic;

    @Builder.Default private BigDecimal hra = BigDecimal.ZERO;
    @Builder.Default private BigDecimal da = BigDecimal.ZERO;
    @Builder.Default private BigDecimal ta = BigDecimal.ZERO;
    @Builder.Default private BigDecimal otherAllowance = BigDecimal.ZERO;
    @Builder.Default private BigDecimal pfDeduction = BigDecimal.ZERO;
    @Builder.Default private BigDecimal esiDeduction = BigDecimal.ZERO;
    @Builder.Default private BigDecimal tdsDeduction = BigDecimal.ZERO;
    @Builder.Default private BigDecimal otherDeduction = BigDecimal.ZERO;

    private BigDecimal grossSalary;
    private BigDecimal netSalary;
    private LocalDate paymentDate;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod = PaymentMethod.BANK_TRANSFER;

    private String transactionId;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private SalaryStatus status = SalaryStatus.PENDING;

    public enum PaymentMethod { BANK_TRANSFER, CASH, CHEQUE }
    public enum SalaryStatus { PENDING, PAID, HOLD }
}
