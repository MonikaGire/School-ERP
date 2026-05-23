package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.AcademicYear;
import com.schoolerp.entity.Exam;
import com.schoolerp.entity.SchoolClass;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.AcademicYearRepository;
import com.schoolerp.repository.ClassRepository;
import com.schoolerp.repository.ExamRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/exams")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Exams")
public class ExamController {

    private final ExamRepository examRepo;
    private final AcademicYearRepository academicYearRepo;
    private final ClassRepository classRepo;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Exam>>> list(
            @RequestParam(required = false) Long academicYearId) {
        List<Exam> exams;
        if (academicYearId != null) {
            exams = examRepo.findByAcademicYearIdAndIsDeletedFalseOrderByStartDateDesc(academicYearId);
        } else {
            exams = examRepo.findAll().stream().filter(e -> !e.isDeleted()).toList();
        }
        return ResponseEntity.ok(ApiResponse.success(exams));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<Exam>> create(@RequestBody Map<String, Object> body) {
        Long academicYearId = Long.valueOf(body.get("academicYearId").toString());
        Long classId = Long.valueOf(body.get("classId").toString());

        AcademicYear academicYear = academicYearRepo.findById(academicYearId)
                .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", academicYearId));
        SchoolClass schoolClass = classRepo.findById(classId)
                .orElseThrow(() -> new ResourceNotFoundException("SchoolClass", classId));

        Exam exam = Exam.builder()
                .name(body.get("name").toString())
                .examType(Exam.ExamType.valueOf(body.get("examType").toString()))
                .academicYear(academicYear)
                .schoolClass(schoolClass)
                .startDate(body.containsKey("startDate") && body.get("startDate") != null
                        ? LocalDate.parse(body.get("startDate").toString()) : null)
                .endDate(body.containsKey("endDate") && body.get("endDate") != null
                        ? LocalDate.parse(body.get("endDate").toString()) : null)
                .description(body.containsKey("description") ? (String) body.get("description") : null)
                .status(Exam.ExamStatus.SCHEDULED)
                .build();
        return ResponseEntity.ok(ApiResponse.success("Exam created", examRepo.save(exam)));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Exam>> update(@PathVariable Long id,
                                                     @RequestBody Map<String, Object> body) {
        Exam exam = examRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exam", id));
        if (body.containsKey("name")) exam.setName(body.get("name").toString());
        if (body.containsKey("examType")) exam.setExamType(Exam.ExamType.valueOf(body.get("examType").toString()));
        if (body.containsKey("startDate") && body.get("startDate") != null)
            exam.setStartDate(LocalDate.parse(body.get("startDate").toString()));
        if (body.containsKey("endDate") && body.get("endDate") != null)
            exam.setEndDate(LocalDate.parse(body.get("endDate").toString()));
        if (body.containsKey("description")) exam.setDescription((String) body.get("description"));
        if (body.containsKey("status")) exam.setStatus(Exam.ExamStatus.valueOf(body.get("status").toString()));
        return ResponseEntity.ok(ApiResponse.success("Updated", examRepo.save(exam)));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Exam exam = examRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exam", id));
        exam.softDelete();
        examRepo.save(exam);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }
}
