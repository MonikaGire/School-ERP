package com.schoolerp.controller;

import com.schoolerp.dto.request.ClassRequest;
import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.SchoolClass;
import com.schoolerp.exception.BadRequestException;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.ClassRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classes")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Classes")
public class ClassController {

    private final ClassRepository repo;

    @GetMapping
    public ResponseEntity<ApiResponse<List<SchoolClass>>> list() {
        return ResponseEntity.ok(ApiResponse.success(
                repo.findAllByIsDeletedFalseOrderByNumericValueAscNameAsc()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SchoolClass>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Class", id))));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<SchoolClass>> create(@Valid @RequestBody ClassRequest req) {
        if (repo.existsByNameAndIsDeletedFalse(req.getName()))
            throw new BadRequestException("Class '" + req.getName() + "' already exists");
        SchoolClass cls = new SchoolClass();
        cls.setName(req.getName());
        cls.setNumericValue(req.getNumericValue());
        cls.setDescription(req.getDescription());
        return ResponseEntity.ok(ApiResponse.success("Class created", repo.save(cls)));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<SchoolClass>> update(@PathVariable Long id,
                                                            @Valid @RequestBody ClassRequest req) {
        SchoolClass cls = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Class", id));
        cls.setName(req.getName());
        cls.setNumericValue(req.getNumericValue());
        cls.setDescription(req.getDescription());
        return ResponseEntity.ok(ApiResponse.success("Updated", repo.save(cls)));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        SchoolClass cls = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Class", id));
        cls.softDelete();
        repo.save(cls);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }
}
