package com.schoolerp.controller;

import com.schoolerp.dto.request.StudentRequest;
import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.dto.response.PageResponse;
import com.schoolerp.entity.Student;
import com.schoolerp.exception.BadRequestException;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.StudentRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Students")
public class StudentController {

    private final StudentRepository repo;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<Student>>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Student.Status status) {
        var pageable = PageRequest.of(page, size, Sort.by("firstName", "lastName"));
        var result = repo.searchStudents(search, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(PageResponse.of(result)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Student>> get(@PathVariable Long id) {
        Student student = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", id));
        return ResponseEntity.ok(ApiResponse.success(student));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<Student>> create(@Valid @RequestBody StudentRequest req) {
        if (repo.existsByAdmissionNumber(req.getAdmissionNumber()))
            throw new BadRequestException("Admission number '" + req.getAdmissionNumber() + "' already exists");
        Student student = new Student();
        mapToEntity(req, student);
        return ResponseEntity.ok(ApiResponse.success("Student created", repo.save(student)));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Student>> update(@PathVariable Long id,
                                                        @Valid @RequestBody StudentRequest req) {
        Student student = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", id));
        mapToEntity(req, student);
        return ResponseEntity.ok(ApiResponse.success("Updated", repo.save(student)));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Student student = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", id));
        student.softDelete();
        repo.save(student);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }

    private void mapToEntity(StudentRequest req, Student s) {
        s.setFirstName(req.getFirstName());
        s.setLastName(req.getLastName());
        s.setAdmissionNumber(req.getAdmissionNumber());
        s.setGender(req.getGender());
        s.setDateOfBirth(req.getDateOfBirth());
        s.setBloodGroup(req.getBloodGroup());
        s.setReligion(req.getReligion());
        s.setCaste(req.getCaste());
        s.setNationality(req.getNationality() != null ? req.getNationality() : "Indian");
        s.setAadharNumber(req.getAadharNumber());
        s.setPhone(req.getPhone());
        s.setEmail(req.getEmail());
        s.setAddress(req.getAddress());
        s.setCity(req.getCity());
        s.setState(req.getState());
        s.setPincode(req.getPincode());
        s.setFatherName(req.getFatherName());
        s.setFatherPhone(req.getFatherPhone());
        s.setFatherEmail(req.getFatherEmail());
        s.setFatherOccupation(req.getFatherOccupation());
        s.setMotherName(req.getMotherName());
        s.setMotherPhone(req.getMotherPhone());
        s.setMotherEmail(req.getMotherEmail());
        s.setMotherOccupation(req.getMotherOccupation());
        s.setGuardianName(req.getGuardianName());
        s.setGuardianPhone(req.getGuardianPhone());
        s.setGuardianRelation(req.getGuardianRelation());
        s.setAdmissionDate(req.getAdmissionDate());
        s.setPreviousSchool(req.getPreviousSchool());
        s.setStatus(req.getStatus() != null ? req.getStatus() : Student.Status.ACTIVE);
    }
}
