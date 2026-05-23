package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.dto.response.PageResponse;
import com.schoolerp.entity.AcademicYear;
import com.schoolerp.entity.AdmissionEnquiry;
import com.schoolerp.entity.SchoolClass;
import com.schoolerp.entity.Staff;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.AcademicYearRepository;
import com.schoolerp.repository.AdmissionEnquiryRepository;
import com.schoolerp.repository.ClassRepository;
import com.schoolerp.repository.StaffRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admissions")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admissions")
public class AdmissionController {

    private final AdmissionEnquiryRepository enquiryRepo;
    private final AcademicYearRepository academicYearRepo;
    private final ClassRepository classRepo;
    private final StaffRepository staffRepo;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<AdmissionEnquiry>>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status) {
        var pageable = PageRequest.of(page, size);
        var result = (status != null)
                ? enquiryRepo.findByStatusAndIsDeletedFalse(AdmissionEnquiry.EnquiryStatus.valueOf(status), pageable)
                : enquiryRepo.findByIsDeletedFalse(pageable);
        return ResponseEntity.ok(ApiResponse.success(PageResponse.of(result)));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<AdmissionEnquiry>> create(@RequestBody Map<String, Object> body) {
        SchoolClass applyingForClass = null;
        if (body.containsKey("applyingForClassId") && body.get("applyingForClassId") != null) {
            Long classId = Long.valueOf(body.get("applyingForClassId").toString());
            applyingForClass = classRepo.findById(classId)
                    .orElseThrow(() -> new ResourceNotFoundException("SchoolClass", classId));
        }
        AcademicYear academicYear = null;
        if (body.containsKey("academicYearId") && body.get("academicYearId") != null) {
            Long yearId = Long.valueOf(body.get("academicYearId").toString());
            academicYear = academicYearRepo.findById(yearId)
                    .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", yearId));
        }
        Staff assignedTo = null;
        if (body.containsKey("assignedToId") && body.get("assignedToId") != null) {
            Long staffId = Long.valueOf(body.get("assignedToId").toString());
            assignedTo = staffRepo.findById(staffId)
                    .orElseThrow(() -> new ResourceNotFoundException("Staff", staffId));
        }

        AdmissionEnquiry enquiry = AdmissionEnquiry.builder()
                .applicantName(body.get("applicantName").toString())
                .dateOfBirth(body.containsKey("dateOfBirth") && body.get("dateOfBirth") != null
                        ? LocalDate.parse(body.get("dateOfBirth").toString()) : null)
                .gender(body.containsKey("gender") && body.get("gender") != null
                        ? AdmissionEnquiry.Gender.valueOf(body.get("gender").toString()) : null)
                .applyingForClass(applyingForClass)
                .academicYear(academicYear)
                .fatherName(body.containsKey("fatherName") ? (String) body.get("fatherName") : null)
                .motherName(body.containsKey("motherName") ? (String) body.get("motherName") : null)
                .phone(body.get("phone").toString())
                .email(body.containsKey("email") ? (String) body.get("email") : null)
                .previousSchool(body.containsKey("previousSchool") ? (String) body.get("previousSchool") : null)
                .enquiryDate(LocalDate.now())
                .status(AdmissionEnquiry.EnquiryStatus.NEW)
                .source(body.containsKey("source") && body.get("source") != null
                        ? AdmissionEnquiry.EnquirySource.valueOf(body.get("source").toString())
                        : AdmissionEnquiry.EnquirySource.WALK_IN)
                .assignedTo(assignedTo)
                .followUpDate(body.containsKey("followUpDate") && body.get("followUpDate") != null
                        ? LocalDate.parse(body.get("followUpDate").toString()) : null)
                .remarks(body.containsKey("remarks") ? (String) body.get("remarks") : null)
                .build();

        AdmissionEnquiry saved = enquiryRepo.save(enquiry);
        String enquiryNumber = "ENQ-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-" + saved.getId();
        saved.setEnquiryNumber(enquiryNumber);
        return ResponseEntity.ok(ApiResponse.success("Enquiry created", enquiryRepo.save(saved)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AdmissionEnquiry>> get(@PathVariable Long id) {
        AdmissionEnquiry enquiry = enquiryRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AdmissionEnquiry", id));
        return ResponseEntity.ok(ApiResponse.success(enquiry));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<AdmissionEnquiry>> update(@PathVariable Long id,
                                                                  @RequestBody Map<String, Object> body) {
        AdmissionEnquiry enquiry = enquiryRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AdmissionEnquiry", id));
        if (body.containsKey("status") && body.get("status") != null)
            enquiry.setStatus(AdmissionEnquiry.EnquiryStatus.valueOf(body.get("status").toString()));
        if (body.containsKey("remarks")) enquiry.setRemarks((String) body.get("remarks"));
        if (body.containsKey("followUpDate") && body.get("followUpDate") != null)
            enquiry.setFollowUpDate(LocalDate.parse(body.get("followUpDate").toString()));
        if (body.containsKey("assignedToId") && body.get("assignedToId") != null) {
            Long staffId = Long.valueOf(body.get("assignedToId").toString());
            Staff staff = staffRepo.findById(staffId)
                    .orElseThrow(() -> new ResourceNotFoundException("Staff", staffId));
            enquiry.setAssignedTo(staff);
        }
        return ResponseEntity.ok(ApiResponse.success("Updated", enquiryRepo.save(enquiry)));
    }

    @GetMapping("/funnel")
    public ResponseEntity<ApiResponse<Map<String, Long>>> funnel() {
        Map<String, Long> funnel = new HashMap<>();
        for (AdmissionEnquiry.EnquiryStatus status : AdmissionEnquiry.EnquiryStatus.values()) {
            long count = enquiryRepo.findByStatusAndIsDeletedFalse(status, PageRequest.of(0, Integer.MAX_VALUE))
                    .getTotalElements();
            funnel.put(status.name(), count);
        }
        return ResponseEntity.ok(ApiResponse.success(funnel));
    }
}
