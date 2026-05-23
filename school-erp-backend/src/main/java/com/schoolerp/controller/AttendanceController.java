package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.AcademicYear;
import com.schoolerp.entity.Attendance;
import com.schoolerp.entity.Section;
import com.schoolerp.entity.Student;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.AcademicYearRepository;
import com.schoolerp.repository.AttendanceRepository;
import com.schoolerp.repository.SectionRepository;
import com.schoolerp.repository.StudentRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Attendance")
public class AttendanceController {

    private final AttendanceRepository attendanceRepo;
    private final StudentRepository studentRepo;
    private final SectionRepository sectionRepo;
    private final AcademicYearRepository academicYearRepo;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Attendance>>> list(
            @RequestParam Long sectionId,
            @RequestParam String date) {
        LocalDate attendanceDate = LocalDate.parse(date);
        var records = attendanceRepo.findBySectionIdAndAttendanceDateAndIsDeletedFalse(sectionId, attendanceDate);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @PostMapping("/mark")
    @Transactional
    public ResponseEntity<ApiResponse<List<Attendance>>> markBulk(
            @RequestBody List<Map<String, Object>> entries) {
        var saved = entries.stream().map(entry -> {
            Long studentId = Long.valueOf(entry.get("studentId").toString());
            Long sectionId = Long.valueOf(entry.get("sectionId").toString());
            Long academicYearId = Long.valueOf(entry.get("academicYearId").toString());
            LocalDate date = LocalDate.parse(entry.get("attendanceDate").toString());
            Attendance.AttendanceStatus status = Attendance.AttendanceStatus.valueOf(entry.get("status").toString());
            Integer periodNumber = entry.containsKey("periodNumber") && entry.get("periodNumber") != null
                    ? Integer.valueOf(entry.get("periodNumber").toString()) : null;
            String remarks = entry.containsKey("remarks") ? (String) entry.get("remarks") : null;

            Student student = studentRepo.findById(studentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Student", studentId));
            Section section = sectionRepo.findById(sectionId)
                    .orElseThrow(() -> new ResourceNotFoundException("Section", sectionId));
            AcademicYear academicYear = academicYearRepo.findById(academicYearId)
                    .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", academicYearId));

            Attendance attendance = Attendance.builder()
                    .student(student)
                    .section(section)
                    .academicYear(academicYear)
                    .attendanceDate(date)
                    .status(status)
                    .periodNumber(periodNumber)
                    .remarks(remarks)
                    .build();
            return attendanceRepo.save(attendance);
        }).toList();
        return ResponseEntity.ok(ApiResponse.success("Attendance marked", saved));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Attendance>> update(@PathVariable Long id,
                                                           @RequestBody Map<String, Object> body) {
        Attendance attendance = attendanceRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance", id));
        if (body.containsKey("status"))
            attendance.setStatus(Attendance.AttendanceStatus.valueOf(body.get("status").toString()));
        if (body.containsKey("remarks"))
            attendance.setRemarks((String) body.get("remarks"));
        return ResponseEntity.ok(ApiResponse.success("Updated", attendanceRepo.save(attendance)));
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> summary(
            @RequestParam Long sectionId,
            @RequestParam int month,
            @RequestParam int year) {
        LocalDate from = LocalDate.of(year, month, 1);

        var records = attendanceRepo.findBySectionIdAndAttendanceDateAndIsDeletedFalse(sectionId, from);

        Map<String, Object> summary = new HashMap<>();
        summary.put("sectionId", sectionId);
        summary.put("month", month);
        summary.put("year", year);
        summary.put("totalRecords", records.size());

        long present = records.stream().filter(a -> a.getStatus() == Attendance.AttendanceStatus.PRESENT).count();
        long absent = records.stream().filter(a -> a.getStatus() == Attendance.AttendanceStatus.ABSENT).count();
        summary.put("present", present);
        summary.put("absent", absent);

        return ResponseEntity.ok(ApiResponse.success(summary));
    }
}
