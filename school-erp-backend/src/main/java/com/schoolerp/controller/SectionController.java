package com.schoolerp.controller;

import com.schoolerp.dto.request.SectionRequest;
import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.AcademicYear;
import com.schoolerp.entity.SchoolClass;
import com.schoolerp.entity.Section;
import com.schoolerp.entity.Staff;
import com.schoolerp.exception.BadRequestException;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.AcademicYearRepository;
import com.schoolerp.repository.ClassRepository;
import com.schoolerp.repository.SectionRepository;
import com.schoolerp.repository.StaffRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sections")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Sections")
public class SectionController {

    private final SectionRepository repo;
    private final ClassRepository classRepo;
    private final AcademicYearRepository yearRepo;
    private final StaffRepository staffRepo;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Section>>> list(
            @RequestParam(required = false) Long classId,
            @RequestParam(required = false) Long academicYearId) {
        List<Section> sections;
        if (classId != null && academicYearId != null) {
            sections = repo.findAllBySchoolClassIdAndAcademicYearIdAndIsDeletedFalse(classId, academicYearId);
        } else if (academicYearId != null) {
            sections = repo.findAllByAcademicYearIdAndIsDeletedFalse(academicYearId);
        } else {
            sections = repo.findAll().stream().filter(s -> !s.isDeleted()).toList();
        }
        return ResponseEntity.ok(ApiResponse.success(sections));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Section>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Section", id))));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<Section>> create(@Valid @RequestBody SectionRequest req) {
        if (repo.existsBySchoolClassIdAndNameAndAcademicYearIdAndIsDeletedFalse(
                req.getClassId(), req.getName(), req.getAcademicYearId()))
            throw new BadRequestException("Section '" + req.getName() + "' already exists for this class/year");

        SchoolClass cls = classRepo.findById(req.getClassId())
                .orElseThrow(() -> new ResourceNotFoundException("Class", req.getClassId()));
        AcademicYear year = yearRepo.findById(req.getAcademicYearId())
                .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", req.getAcademicYearId()));

        Section section = new Section();
        section.setSchoolClass(cls);
        section.setName(req.getName());
        section.setAcademicYear(year);
        section.setCapacity(req.getCapacity());
        if (req.getClassTeacherId() != null) {
            Staff teacher = staffRepo.findById(req.getClassTeacherId())
                    .orElseThrow(() -> new ResourceNotFoundException("Staff", req.getClassTeacherId()));
            section.setClassTeacher(teacher);
        }
        return ResponseEntity.ok(ApiResponse.success("Section created", repo.save(section)));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Section>> update(@PathVariable Long id,
                                                        @Valid @RequestBody SectionRequest req) {
        Section section = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Section", id));
        section.setName(req.getName());
        section.setCapacity(req.getCapacity());
        if (req.getClassTeacherId() != null) {
            Staff teacher = staffRepo.findById(req.getClassTeacherId())
                    .orElseThrow(() -> new ResourceNotFoundException("Staff", req.getClassTeacherId()));
            section.setClassTeacher(teacher);
        }
        return ResponseEntity.ok(ApiResponse.success("Updated", repo.save(section)));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Section section = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Section", id));
        section.softDelete();
        repo.save(section);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }
}
