package com.schoolerp.controller;

import com.schoolerp.dto.request.AcademicYearRequest;
import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.AcademicYear;
import com.schoolerp.exception.BadRequestException;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.AcademicYearRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/academic-years")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Academic Years")
public class AcademicYearController {

    private final AcademicYearRepository repo;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AcademicYear>>> list() {
        return ResponseEntity.ok(ApiResponse.success(repo.findAllByIsDeletedFalseOrderByStartDateDesc()));
    }

    @GetMapping("/current")
    public ResponseEntity<ApiResponse<AcademicYear>> current() {
        AcademicYear year = repo.findByIsCurrentTrueAndIsDeletedFalse()
                .orElseThrow(() -> new ResourceNotFoundException("No current academic year set"));
        return ResponseEntity.ok(ApiResponse.success(year));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AcademicYear>> get(@PathVariable Long id) {
        AcademicYear year = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", id));
        return ResponseEntity.ok(ApiResponse.success(year));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<AcademicYear>> create(@Valid @RequestBody AcademicYearRequest req) {
        if (req.getEndDate().isBefore(req.getStartDate())) {
            throw new BadRequestException("End date must be after start date");
        }
        if (req.isCurrent()) repo.clearCurrentYear();
        AcademicYear year = new AcademicYear();
        year.setName(req.getName());
        year.setStartDate(req.getStartDate());
        year.setEndDate(req.getEndDate());
        year.setCurrent(req.isCurrent());
        year.setStatus(AcademicYear.Status.ACTIVE);
        return ResponseEntity.ok(ApiResponse.success("Academic year created", repo.save(year)));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<AcademicYear>> update(@PathVariable Long id,
                                                             @Valid @RequestBody AcademicYearRequest req) {
        AcademicYear year = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", id));
        if (req.isCurrent()) repo.clearCurrentYear();
        year.setName(req.getName());
        year.setStartDate(req.getStartDate());
        year.setEndDate(req.getEndDate());
        year.setCurrent(req.isCurrent());
        return ResponseEntity.ok(ApiResponse.success("Updated", repo.save(year)));
    }

    @PutMapping("/{id}/set-current")
    @Transactional
    public ResponseEntity<ApiResponse<AcademicYear>> setCurrent(@PathVariable Long id) {
        AcademicYear year = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", id));
        repo.clearCurrentYear();
        year.setCurrent(true);
        return ResponseEntity.ok(ApiResponse.success("Set as current year", repo.save(year)));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        AcademicYear year = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", id));
        year.softDelete();
        repo.save(year);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }
}
