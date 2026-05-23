package com.schoolerp.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class DashboardStatsResponse {
    private long totalStudents;
    private long totalStaff;
    private BigDecimal feeCollectedToday;
    private Integer attendancePercent;
    private long pendingFees;
    private long newAdmissions;
    private long overdueBooks;
    private long pendingLeaves;
}
