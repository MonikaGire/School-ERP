package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.dto.response.PageResponse;
import com.schoolerp.entity.AcademicYear;
import com.schoolerp.entity.Enrollment;
import com.schoolerp.entity.SchoolClass;
import com.schoolerp.entity.Section;
import com.schoolerp.entity.Student;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.AcademicYearRepository;
import com.schoolerp.repository.ClassRepository;
import com.schoolerp.repository.EnrollmentRepository;
import com.schoolerp.repository.SectionRepository;
import com.schoolerp.repository.StudentRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/enrollments")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Enrollments")
public class EnrollmentController {

    private final EnrollmentRepository enrollmentRepo;
    private final StudentRepository studentRepo;
    private final AcademicYearRepository academicYearRepo;
    private final ClassRepository classRepo;
    private final SectionRepository sectionRepo;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<Enrollment>>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Long academicYearId,
            @RequestParam(required = false) Long classId,
            @RequestParam(required = false) Long sectionId) {
        var pageable = PageRequest.of(page, size);
        var result = enrollmentRepo.findEnrollments(academicYearId, classId, sectionId, pageable);
        return ResponseEntity.ok(ApiResponse.success(PageResponse.of(result)));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<Enrollment>> create(@RequestBody Map<String, Object> body) {
        Long studentId = Long.valueOf(body.get("studentId").toString());
        Long academicYearId = Long.valueOf(body.get("academicYearId").toString());
        Long classId = Long.valueOf(body.get("classId").toString());
        Long sectionId = Long.valueOf(body.get("sectionId").toString());
        String rollNumber = body.containsKey("rollNumber") ? body.get("rollNumber").toString() : null;
        LocalDate enrollmentDate = body.containsKey("enrollmentDate") && body.get("enrollmentDate") != null
                ? LocalDate.parse(body.get("enrollmentDate").toString()) : LocalDate.now();

        Student student = studentRepo.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", studentId));
        AcademicYear academicYear = academicYearRepo.findById(academicYearId)
                .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", academicYearId));
        SchoolClass schoolClass = classRepo.findById(classId)
                .orElseThrow(() -> new ResourceNotFoundException("SchoolClass", classId));
        Section section = sectionRepo.findById(sectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Section", sectionId));

        Enrollment enrollment = Enrollment.builder()
                .student(student)
                .academicYear(academicYear)
                .schoolClass(schoolClass)
                .section(section)
                .rollNumber(rollNumber)
                .enrollmentDate(enrollmentDate)
                .status(Enrollment.Status.ACTIVE)
                .build();
        return ResponseEntity.ok(ApiResponse.success("Enrolled", enrollmentRepo.save(enrollment)));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Enrollment>> update(@PathVariable Long id,
                                                           @RequestBody Map<String, Object> body) {
        Enrollment enrollment = enrollmentRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment", id));
        if (body.containsKey("rollNumber"))
            enrollment.setRollNumber(body.get("rollNumber").toString());
        if (body.containsKey("status"))
            enrollment.setStatus(Enrollment.Status.valueOf(body.get("status").toString()));
        if (body.containsKey("sectionId")) {
            Long sectionId = Long.valueOf(body.get("sectionId").toString());
            Section section = sectionRepo.findById(sectionId)
                    .orElseThrow(() -> new ResourceNotFoundException("Section", sectionId));
            enrollment.setSection(section);
        }
        return ResponseEntity.ok(ApiResponse.success("Updated", enrollmentRepo.save(enrollment)));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Enrollment enrollment = enrollmentRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment", id));
        enrollment.softDelete();
        enrollmentRepo.save(enrollment);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }
}
