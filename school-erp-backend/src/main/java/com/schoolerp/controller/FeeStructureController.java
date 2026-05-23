package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.AcademicYear;
import com.schoolerp.entity.FeeStructure;
import com.schoolerp.entity.SchoolClass;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.AcademicYearRepository;
import com.schoolerp.repository.ClassRepository;
import com.schoolerp.repository.FeeStructureRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/fee-structures")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Fee Structures")
public class FeeStructureController {

    private final FeeStructureRepository feeStructureRepo;
    private final AcademicYearRepository academicYearRepo;
    private final ClassRepository classRepo;

    @GetMapping
    public ResponseEntity<ApiResponse<List<FeeStructure>>> list(
            @RequestParam(required = false) Long academicYearId) {
        List<FeeStructure> result;
        if (academicYearId != null) {
            result = feeStructureRepo.findByAcademicYearIdAndIsDeletedFalse(academicYearId);
        } else {
            result = feeStructureRepo.findAll().stream().filter(f -> !f.isDeleted()).toList();
        }
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FeeStructure>> get(@PathVariable Long id) {
        FeeStructure fs = feeStructureRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("FeeStructure", id));
        return ResponseEntity.ok(ApiResponse.success(fs));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<FeeStructure>> create(@RequestBody Map<String, Object> body) {
        Long academicYearId = Long.valueOf(body.get("academicYearId").toString());
        AcademicYear academicYear = academicYearRepo.findById(academicYearId)
                .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", academicYearId));

        SchoolClass schoolClass = null;
        if (body.containsKey("classId") && body.get("classId") != null) {
            Long classId = Long.valueOf(body.get("classId").toString());
            schoolClass = classRepo.findById(classId)
                    .orElseThrow(() -> new ResourceNotFoundException("SchoolClass", classId));
        }

        FeeStructure fs = FeeStructure.builder()
                .name(body.get("name").toString())
                .academicYear(academicYear)
                .schoolClass(schoolClass)
                .feeType(FeeStructure.FeeType.valueOf(body.get("feeType").toString()))
                .amount(new BigDecimal(body.get("amount").toString()))
                .dueDate(body.containsKey("dueDate") && body.get("dueDate") != null
                        ? LocalDate.parse(body.get("dueDate").toString()) : null)
                .frequency(body.containsKey("frequency") && body.get("frequency") != null
                        ? FeeStructure.Frequency.valueOf(body.get("frequency").toString())
                        : FeeStructure.Frequency.MONTHLY)
                .lateFeePerDay(body.containsKey("lateFeePerDay") && body.get("lateFeePerDay") != null
                        ? new BigDecimal(body.get("lateFeePerDay").toString()) : BigDecimal.ZERO)
                .description(body.containsKey("description") ? (String) body.get("description") : null)
                .build();
        return ResponseEntity.ok(ApiResponse.success("Fee structure created", feeStructureRepo.save(fs)));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<FeeStructure>> update(@PathVariable Long id,
                                                             @RequestBody Map<String, Object> body) {
        FeeStructure fs = feeStructureRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("FeeStructure", id));
        if (body.containsKey("name")) fs.setName(body.get("name").toString());
        if (body.containsKey("amount") && body.get("amount") != null)
            fs.setAmount(new BigDecimal(body.get("amount").toString()));
        if (body.containsKey("dueDate") && body.get("dueDate") != null)
            fs.setDueDate(LocalDate.parse(body.get("dueDate").toString()));
        if (body.containsKey("frequency") && body.get("frequency") != null)
            fs.setFrequency(FeeStructure.Frequency.valueOf(body.get("frequency").toString()));
        if (body.containsKey("lateFeePerDay") && body.get("lateFeePerDay") != null)
            fs.setLateFeePerDay(new BigDecimal(body.get("lateFeePerDay").toString()));
        if (body.containsKey("description")) fs.setDescription((String) body.get("description"));
        return ResponseEntity.ok(ApiResponse.success("Updated", feeStructureRepo.save(fs)));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        FeeStructure fs = feeStructureRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("FeeStructure", id));
        fs.softDelete();
        feeStructureRepo.save(fs);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }
}
