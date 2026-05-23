package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.LeaveApplication;
import com.schoolerp.entity.SalaryRecord;
import com.schoolerp.entity.Staff;
import com.schoolerp.entity.StaffAttendance;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.LeaveApplicationRepository;
import com.schoolerp.repository.SalaryRecordRepository;
import com.schoolerp.repository.StaffAttendanceRepository;
import com.schoolerp.repository.StaffRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hr")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "HR")
public class HRController {

    private final StaffAttendanceRepository staffAttendanceRepo;
    private final LeaveApplicationRepository leaveRepo;
    private final SalaryRecordRepository salaryRepo;
    private final StaffRepository staffRepo;

    // ---- Staff Attendance ----

    @GetMapping("/attendance")
    public ResponseEntity<ApiResponse<List<StaffAttendance>>> listAttendance(
            @RequestParam(required = false) String date) {
        LocalDate attendanceDate = (date != null) ? LocalDate.parse(date) : LocalDate.now();
        return ResponseEntity.ok(ApiResponse.success(
                staffAttendanceRepo.findByAttendanceDateAndIsDeletedFalse(attendanceDate)));
    }

    @PostMapping("/attendance/mark")
    @Transactional
    public ResponseEntity<ApiResponse<StaffAttendance>> markAttendance(@RequestBody Map<String, Object> body) {
        Long staffId = Long.valueOf(body.get("staffId").toString());
        Staff staff = staffRepo.findById(staffId)
                .orElseThrow(() -> new ResourceNotFoundException("Staff", staffId));

        LocalDate attendanceDate = body.containsKey("attendanceDate") && body.get("attendanceDate") != null
                ? LocalDate.parse(body.get("attendanceDate").toString()) : LocalDate.now();

        // Update existing if already marked
        StaffAttendance attendance = staffAttendanceRepo
                .findByStaffIdAndAttendanceDateAndIsDeletedFalse(staffId, attendanceDate)
                .orElse(StaffAttendance.builder().staff(staff).attendanceDate(attendanceDate).build());

        attendance.setStatus(StaffAttendance.AttendanceStatus.valueOf(body.get("status").toString()));
        if (body.containsKey("checkInTime") && body.get("checkInTime") != null)
            attendance.setCheckInTime(LocalTime.parse(body.get("checkInTime").toString()));
        if (body.containsKey("checkOutTime") && body.get("checkOutTime") != null)
            attendance.setCheckOutTime(LocalTime.parse(body.get("checkOutTime").toString()));
        if (body.containsKey("remarks")) attendance.setRemarks((String) body.get("remarks"));

        return ResponseEntity.ok(ApiResponse.success("Attendance marked", staffAttendanceRepo.save(attendance)));
    }

    // ---- Leave Applications ----

    @GetMapping("/leaves")
    public ResponseEntity<ApiResponse<List<LeaveApplication>>> listLeaves(
            @RequestParam(required = false) String status) {
        List<LeaveApplication> leaves = (status != null)
                ? leaveRepo.findByStatusAndIsDeletedFalse(LeaveApplication.LeaveStatus.valueOf(status))
                : leaveRepo.findAll().stream().filter(l -> !l.isDeleted()).toList();
        return ResponseEntity.ok(ApiResponse.success(leaves));
    }

    @PostMapping("/leaves")
    @Transactional
    public ResponseEntity<ApiResponse<LeaveApplication>> applyLeave(@RequestBody Map<String, Object> body) {
        Long staffId = Long.valueOf(body.get("staffId").toString());
        Staff staff = staffRepo.findById(staffId)
                .orElseThrow(() -> new ResourceNotFoundException("Staff", staffId));

        LocalDate fromDate = LocalDate.parse(body.get("fromDate").toString());
        LocalDate toDate = LocalDate.parse(body.get("toDate").toString());
        int totalDays = (int) (toDate.toEpochDay() - fromDate.toEpochDay()) + 1;

        LeaveApplication leave = LeaveApplication.builder()
                .staff(staff)
                .leaveType(LeaveApplication.LeaveType.valueOf(body.get("leaveType").toString()))
                .fromDate(fromDate)
                .toDate(toDate)
                .totalDays(totalDays)
                .reason(body.containsKey("reason") ? (String) body.get("reason") : null)
                .status(LeaveApplication.LeaveStatus.PENDING)
                .build();
        return ResponseEntity.ok(ApiResponse.success("Leave applied", leaveRepo.save(leave)));
    }

    @PutMapping("/leaves/{id}/approve")
    @Transactional
    public ResponseEntity<ApiResponse<LeaveApplication>> approveLeave(@PathVariable Long id,
                                                                        @RequestBody Map<String, Object> body) {
        LeaveApplication leave = leaveRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("LeaveApplication", id));

        boolean approved = Boolean.parseBoolean(body.get("approved").toString());
        leave.setStatus(approved ? LeaveApplication.LeaveStatus.APPROVED : LeaveApplication.LeaveStatus.REJECTED);
        leave.setApprovedDate(LocalDate.now());
        if (body.containsKey("remarks")) leave.setRemarks((String) body.get("remarks"));

        return ResponseEntity.ok(ApiResponse.success(approved ? "Approved" : "Rejected", leaveRepo.save(leave)));
    }

    // ---- Salary ----

    @GetMapping("/salary")
    public ResponseEntity<ApiResponse<List<SalaryRecord>>> listSalary(
            @RequestParam(required = false) String monthYear) {
        List<SalaryRecord> records = (monthYear != null)
                ? salaryRepo.findByMonthYearAndIsDeletedFalse(monthYear)
                : salaryRepo.findAll().stream().filter(s -> !s.isDeleted()).toList();
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @PostMapping("/salary/generate")
    @Transactional
    public ResponseEntity<ApiResponse<List<SalaryRecord>>> generateSalary(@RequestBody Map<String, Object> body) {
        String monthYear = body.get("monthYear").toString();

        List<Staff> allStaff = staffRepo.findAll().stream().filter(s -> s.isActive() && !s.isDeleted()).toList();

        List<SalaryRecord> records = allStaff.stream().map(staff -> {
            // Skip if already generated
            return salaryRepo.findByStaffIdAndMonthYearAndIsDeletedFalse(staff.getId(), monthYear)
                    .orElseGet(() -> {
                        BigDecimal basic = staff.getSalaryBasic() != null ? staff.getSalaryBasic() : BigDecimal.ZERO;
                        BigDecimal hra = basic.multiply(new BigDecimal("0.20"));
                        BigDecimal da = basic.multiply(new BigDecimal("0.10"));
                        BigDecimal ta = new BigDecimal("1500");
                        BigDecimal gross = basic.add(hra).add(da).add(ta);
                        BigDecimal pf = basic.multiply(new BigDecimal("0.12"));
                        BigDecimal esi = gross.multiply(new BigDecimal("0.0075"));
                        BigDecimal net = gross.subtract(pf).subtract(esi);

                        SalaryRecord record = SalaryRecord.builder()
                                .staff(staff)
                                .monthYear(monthYear)
                                .basic(basic)
                                .hra(hra)
                                .da(da)
                                .ta(ta)
                                .grossSalary(gross)
                                .pfDeduction(pf)
                                .esiDeduction(esi)
                                .netSalary(net)
                                .status(SalaryRecord.SalaryStatus.PENDING)
                                .build();
                        return salaryRepo.save(record);
                    });
        }).toList();

        return ResponseEntity.ok(ApiResponse.success("Salary generated for " + records.size() + " staff", records));
    }

    @PutMapping("/salary/{id}/pay")
    @Transactional
    public ResponseEntity<ApiResponse<SalaryRecord>> markPaid(@PathVariable Long id,
                                                               @RequestBody(required = false) Map<String, Object> body) {
        SalaryRecord record = salaryRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SalaryRecord", id));
        record.setStatus(SalaryRecord.SalaryStatus.PAID);
        record.setPaymentDate(LocalDate.now());
        if (body != null && body.containsKey("transactionId"))
            record.setTransactionId((String) body.get("transactionId"));
        if (body != null && body.containsKey("paymentMethod") && body.get("paymentMethod") != null)
            record.setPaymentMethod(SalaryRecord.PaymentMethod.valueOf(body.get("paymentMethod").toString()));
        return ResponseEntity.ok(ApiResponse.success("Marked as paid", salaryRepo.save(record)));
    }
}
