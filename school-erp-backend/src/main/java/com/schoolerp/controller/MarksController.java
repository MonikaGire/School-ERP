package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.ExamSchedule;
import com.schoolerp.entity.Marks;
import com.schoolerp.entity.Student;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.ExamScheduleRepository;
import com.schoolerp.repository.MarksRepository;
import com.schoolerp.repository.StudentRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/marks")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Marks")
public class MarksController {

    private final MarksRepository marksRepo;
    private final ExamScheduleRepository scheduleRepo;
    private final StudentRepository studentRepo;

    @GetMapping("/exam-schedule/{scheduleId}")
    public ResponseEntity<ApiResponse<List<Marks>>> bySchedule(@PathVariable Long scheduleId) {
        return ResponseEntity.ok(ApiResponse.success(
                marksRepo.findByExamScheduleIdAndIsDeletedFalse(scheduleId)));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<ApiResponse<List<Marks>>> byStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(ApiResponse.success(
                marksRepo.findByStudentIdAndIsDeletedFalse(studentId)));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<List<Marks>>> upsertBulk(
            @RequestBody List<Map<String, Object>> entries) {
        List<Marks> saved = entries.stream().map(entry -> {
            Long scheduleId = Long.valueOf(entry.get("examScheduleId").toString());
            Long studentId = Long.valueOf(entry.get("studentId").toString());

            ExamSchedule schedule = scheduleRepo.findById(scheduleId)
                    .orElseThrow(() -> new ResourceNotFoundException("ExamSchedule", scheduleId));
            Student student = studentRepo.findById(studentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Student", studentId));

            Marks marks = marksRepo
                    .findByExamScheduleIdAndStudentIdAndIsDeletedFalse(scheduleId, studentId)
                    .orElse(Marks.builder().examSchedule(schedule).student(student).build());

            if (entry.containsKey("marksObtained") && entry.get("marksObtained") != null)
                marks.setMarksObtained(new BigDecimal(entry.get("marksObtained").toString()));
            if (entry.containsKey("practicalMarks") && entry.get("practicalMarks") != null)
                marks.setPracticalMarks(new BigDecimal(entry.get("practicalMarks").toString()));
            if (entry.containsKey("grade")) marks.setGrade((String) entry.get("grade"));
            if (entry.containsKey("isAbsent") && entry.get("isAbsent") != null)
                marks.setAbsent(Boolean.parseBoolean(entry.get("isAbsent").toString()));
            if (entry.containsKey("isExempted") && entry.get("isExempted") != null)
                marks.setExempted(Boolean.parseBoolean(entry.get("isExempted").toString()));
            if (entry.containsKey("remarks")) marks.setRemarks((String) entry.get("remarks"));

            return marksRepo.save(marks);
        }).toList();
        return ResponseEntity.ok(ApiResponse.success("Marks saved", saved));
    }
}
