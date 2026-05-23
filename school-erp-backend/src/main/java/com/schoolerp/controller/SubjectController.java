package com.schoolerp.controller;

import com.schoolerp.dto.request.SubjectRequest;
import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.SchoolClass;
import com.schoolerp.entity.Subject;
import com.schoolerp.exception.BadRequestException;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.ClassRepository;
import com.schoolerp.repository.SubjectRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subjects")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Subjects")
public class SubjectController {

    private final SubjectRepository repo;
    private final ClassRepository classRepo;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Subject>>> list(
            @RequestParam(required = false) Long classId) {
        List<Subject> subjects = classId != null
                ? repo.findAllBySchoolClassIdAndIsDeletedFalse(classId)
                : repo.findAllByIsDeletedFalseOrderByNameAsc();
        return ResponseEntity.ok(ApiResponse.success(subjects));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Subject>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Subject", id))));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<Subject>> create(@Valid @RequestBody SubjectRequest req) {
        if (repo.existsByCodeAndIsDeletedFalse(req.getCode()))
            throw new BadRequestException("Subject code '" + req.getCode() + "' already exists");
        Subject subject = buildSubject(new Subject(), req);
        return ResponseEntity.ok(ApiResponse.success("Subject created", repo.save(subject)));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Subject>> update(@PathVariable Long id,
                                                        @Valid @RequestBody SubjectRequest req) {
        Subject subject = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", id));
        return ResponseEntity.ok(ApiResponse.success("Updated", repo.save(buildSubject(subject, req))));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Subject subject = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", id));
        subject.softDelete();
        repo.save(subject);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }

    private Subject buildSubject(Subject s, SubjectRequest req) {
        s.setName(req.getName());
        s.setCode(req.getCode());
        s.setSubjectType(req.getSubjectType());
        s.setPassMarks(req.getPassMarks());
        s.setMaxMarks(req.getMaxMarks());
        s.setOptional(req.isOptional());
        if (req.getClassId() != null) {
            SchoolClass cls = classRepo.findById(req.getClassId())
                    .orElseThrow(() -> new ResourceNotFoundException("Class", req.getClassId()));
            s.setSchoolClass(cls);
        }
        return s;
    }
}
