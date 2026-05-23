package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.dto.response.DashboardStatsResponse;
import com.schoolerp.repository.StudentRepository;
import com.schoolerp.repository.StaffRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Dashboard")
public class DashboardController {

    private final StudentRepository studentRepository;
    private final StaffRepository staffRepository;

    @GetMapping("/admin")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> adminDashboard() {
        long totalStudents = studentRepository.count();
        long totalStaff = staffRepository.count();

        DashboardStatsResponse stats = DashboardStatsResponse.builder()
                .totalStudents(totalStudents)
                .totalStaff(totalStaff)
                .feeCollectedToday(BigDecimal.ZERO)
                .attendancePercent(0)
                .pendingFees(0)
                .newAdmissions(0)
                .overdueBooks(0)
                .pendingLeaves(0)
                .build();

        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/teacher")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> teacherDashboard() {
        return ResponseEntity.ok(ApiResponse.success(
                DashboardStatsResponse.builder().build()));
    }

    @GetMapping("/student")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> studentDashboard() {
        return ResponseEntity.ok(ApiResponse.success(
                DashboardStatsResponse.builder().build()));
    }

    @GetMapping("/parent")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> parentDashboard() {
        return ResponseEntity.ok(ApiResponse.success(
                DashboardStatsResponse.builder().build()));
    }
}
