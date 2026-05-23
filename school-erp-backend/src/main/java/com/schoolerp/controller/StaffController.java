package com.schoolerp.controller;

import com.schoolerp.dto.request.StaffRequest;
import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.dto.response.PageResponse;
import com.schoolerp.entity.Staff;
import com.schoolerp.entity.User;
import com.schoolerp.exception.BadRequestException;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.StaffRepository;
import com.schoolerp.repository.UserRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/staff")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Staff")
public class StaffController {

    private final StaffRepository repo;
    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<Staff>>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Staff.StaffType staffType,
            @RequestParam(required = false) String department) {
        var pageable = PageRequest.of(page, size, Sort.by("firstName", "lastName"));
        var result = repo.searchStaff(search, staffType, department, pageable);
        return ResponseEntity.ok(ApiResponse.success(PageResponse.of(result)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Staff>> get(@PathVariable Long id) {
        Staff staff = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff", id));
        return ResponseEntity.ok(ApiResponse.success(staff));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<Staff>> create(@Valid @RequestBody StaffRequest req) {
        if (repo.existsByEmployeeCode(req.getEmployeeCode()))
            throw new BadRequestException("Employee code '" + req.getEmployeeCode() + "' already exists");

        Staff staff = new Staff();
        mapToEntity(req, staff);

        if (req.getUsername() != null && !req.getUsername().isBlank()) {
            if (userRepo.existsByUsername(req.getUsername()))
                throw new BadRequestException("Username '" + req.getUsername() + "' already taken");
            User user = User.builder()
                    .username(req.getUsername())
                    .email(req.getEmail() != null ? req.getEmail() : req.getUsername() + "@school.edu")
                    .passwordHash(passwordEncoder.encode(req.getPassword() != null ? req.getPassword() : "Staff@123"))
                    .role(User.Role.TEACHER)
                    .isActive(true)
                    .build();
            staff.setUser(userRepo.save(user));
        }
        return ResponseEntity.ok(ApiResponse.success("Staff created", repo.save(staff)));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Staff>> update(@PathVariable Long id,
                                                      @Valid @RequestBody StaffRequest req) {
        Staff staff = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff", id));
        mapToEntity(req, staff);
        return ResponseEntity.ok(ApiResponse.success("Updated", repo.save(staff)));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Staff staff = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff", id));
        staff.softDelete();
        repo.save(staff);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }

    private void mapToEntity(StaffRequest req, Staff s) {
        s.setFirstName(req.getFirstName());
        s.setLastName(req.getLastName());
        s.setEmployeeCode(req.getEmployeeCode());
        s.setGender(req.getGender());
        s.setDateOfBirth(req.getDateOfBirth());
        s.setDateOfJoining(req.getDateOfJoining());
        s.setDesignation(req.getDesignation());
        s.setDepartment(req.getDepartment());
        s.setStaffType(req.getStaffType() != null ? req.getStaffType() : Staff.StaffType.TEACHING);
        s.setQualification(req.getQualification());
        s.setExperienceYears(req.getExperienceYears() != null ? req.getExperienceYears() : 0);
        s.setPhone(req.getPhone());
        s.setEmail(req.getEmail());
        s.setAddress(req.getAddress());
        s.setSalaryBasic(req.getSalaryBasic());
        s.setBloodGroup(req.getBloodGroup());
        s.setAadharNumber(req.getAadharNumber());
        s.setPanNumber(req.getPanNumber());
        s.setBankAccount(req.getBankAccount());
        s.setBankName(req.getBankName());
        s.setIfscCode(req.getIfscCode());
        s.setActive(true);
    }
}
