package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.Exam;
import com.schoolerp.entity.ExamSchedule;
import com.schoolerp.entity.Section;
import com.schoolerp.entity.Subject;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.ExamRepository;
import com.schoolerp.repository.ExamScheduleRepository;
import com.schoolerp.repository.SectionRepository;
import com.schoolerp.repository.SubjectRepository;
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
@RequestMapping("/api/exam-schedules")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Exam Schedules")
public class ExamScheduleController {

    private final ExamScheduleRepository scheduleRepo;
    private final ExamRepository examRepo;
    private final SubjectRepository subjectRepo;
    private final SectionRepository sectionRepo;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ExamSchedule>>> list(@RequestParam Long examId) {
        return ResponseEntity.ok(ApiResponse.success(
                scheduleRepo.findByExamIdAndIsDeletedFalse(examId)));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<ExamSchedule>> create(@RequestBody Map<String, Object> body) {
        Long examId = Long.valueOf(body.get("examId").toString());
        Long subjectId = Long.valueOf(body.get("subjectId").toString());
        Long sectionId = Long.valueOf(body.get("sectionId").toString());

        Exam exam = examRepo.findById(examId)
                .orElseThrow(() -> new ResourceNotFoundException("Exam", examId));
        Subject subject = subjectRepo.findById(subjectId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", subjectId));
        Section section = sectionRepo.findById(sectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Section", sectionId));

        ExamSchedule schedule = ExamSchedule.builder()
                .exam(exam)
                .subject(subject)
                .section(section)
                .examDate(LocalDate.parse(body.get("examDate").toString()))
                .startTime(body.containsKey("startTime") && body.get("startTime") != null
                        ? LocalTime.parse(body.get("startTime").toString()) : null)
                .endTime(body.containsKey("endTime") && body.get("endTime") != null
                        ? LocalTime.parse(body.get("endTime").toString()) : null)
                .maxMarks(new BigDecimal(body.get("maxMarks").toString()))
                .passMarks(new BigDecimal(body.get("passMarks").toString()))
                .venue(body.containsKey("venue") ? (String) body.get("venue") : null)
                .build();
        return ResponseEntity.ok(ApiResponse.success("Schedule created", scheduleRepo.save(schedule)));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<ExamSchedule>> update(@PathVariable Long id,
                                                             @RequestBody Map<String, Object> body) {
        ExamSchedule schedule = scheduleRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ExamSchedule", id));
        if (body.containsKey("examDate") && body.get("examDate") != null)
            schedule.setExamDate(LocalDate.parse(body.get("examDate").toString()));
        if (body.containsKey("startTime") && body.get("startTime") != null)
            schedule.setStartTime(LocalTime.parse(body.get("startTime").toString()));
        if (body.containsKey("endTime") && body.get("endTime") != null)
            schedule.setEndTime(LocalTime.parse(body.get("endTime").toString()));
        if (body.containsKey("maxMarks") && body.get("maxMarks") != null)
            schedule.setMaxMarks(new BigDecimal(body.get("maxMarks").toString()));
        if (body.containsKey("passMarks") && body.get("passMarks") != null)
            schedule.setPassMarks(new BigDecimal(body.get("passMarks").toString()));
        if (body.containsKey("venue")) schedule.setVenue((String) body.get("venue"));
        return ResponseEntity.ok(ApiResponse.success("Updated", scheduleRepo.save(schedule)));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        ExamSchedule schedule = scheduleRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ExamSchedule", id));
        schedule.softDelete();
        scheduleRepo.save(schedule);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }
}
