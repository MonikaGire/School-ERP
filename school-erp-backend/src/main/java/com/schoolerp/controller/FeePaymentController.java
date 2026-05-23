package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.AcademicYear;
import com.schoolerp.entity.FeePayment;
import com.schoolerp.entity.FeeStructure;
import com.schoolerp.entity.Student;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.AcademicYearRepository;
import com.schoolerp.repository.FeePaymentRepository;
import com.schoolerp.repository.FeeStructureRepository;
import com.schoolerp.repository.StudentRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/fee-payments")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Fee Payments")
public class FeePaymentController {

    private final FeePaymentRepository feePaymentRepo;
    private final StudentRepository studentRepo;
    private final FeeStructureRepository feeStructureRepo;
    private final AcademicYearRepository academicYearRepo;

    @GetMapping
    public ResponseEntity<ApiResponse<List<FeePayment>>> list(
            @RequestParam(required = false) Long studentId,
            @RequestParam(required = false) Long academicYearId) {
        if (studentId != null && academicYearId != null) {
            return ResponseEntity.ok(ApiResponse.success(
                    feePaymentRepo.findByStudentIdAndAcademicYearIdAndIsDeletedFalse(studentId, academicYearId)));
        }
        return ResponseEntity.ok(ApiResponse.success(
                feePaymentRepo.findAll().stream().filter(p -> !p.isDeleted()).toList()));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<FeePayment>> create(@RequestBody Map<String, Object> body) {
        Long studentId = Long.valueOf(body.get("studentId").toString());
        Long feeStructureId = Long.valueOf(body.get("feeStructureId").toString());
        Long academicYearId = Long.valueOf(body.get("academicYearId").toString());

        Student student = studentRepo.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", studentId));
        FeeStructure feeStructure = feeStructureRepo.findById(feeStructureId)
                .orElseThrow(() -> new ResourceNotFoundException("FeeStructure", feeStructureId));
        AcademicYear academicYear = academicYearRepo.findById(academicYearId)
                .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", academicYearId));

        FeePayment payment = FeePayment.builder()
                .student(student)
                .feeStructure(feeStructure)
                .academicYear(academicYear)
                .amountPaid(new BigDecimal(body.get("amountPaid").toString()))
                .lateFeePaid(body.containsKey("lateFeePaid") && body.get("lateFeePaid") != null
                        ? new BigDecimal(body.get("lateFeePaid").toString()) : BigDecimal.ZERO)
                .discountAmount(body.containsKey("discountAmount") && body.get("discountAmount") != null
                        ? new BigDecimal(body.get("discountAmount").toString()) : BigDecimal.ZERO)
                .paymentDate(body.containsKey("paymentDate") && body.get("paymentDate") != null
                        ? LocalDate.parse(body.get("paymentDate").toString()) : LocalDate.now())
                .paymentMethod(FeePayment.PaymentMethod.valueOf(body.get("paymentMethod").toString()))
                .transactionId(body.containsKey("transactionId") ? (String) body.get("transactionId") : null)
                .monthYear(body.containsKey("monthYear") ? (String) body.get("monthYear") : null)
                .remarks(body.containsKey("remarks") ? (String) body.get("remarks") : null)
                .build();

        // Save first to get the ID, then set receipt number
        FeePayment saved = feePaymentRepo.save(payment);
        String receiptNumber = "REC-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-" + saved.getId();
        saved.setReceiptNumber(receiptNumber);
        return ResponseEntity.ok(ApiResponse.success("Payment recorded", feePaymentRepo.save(saved)));
    }

    @GetMapping("/student/{studentId}/ledger")
    public ResponseEntity<ApiResponse<List<FeePayment>>> ledger(@PathVariable Long studentId) {
        return ResponseEntity.ok(ApiResponse.success(
                feePaymentRepo.findAll().stream()
                        .filter(p -> !p.isDeleted() && p.getStudent().getId().equals(studentId))
                        .toList()));
    }

    @GetMapping("/dues")
    public ResponseEntity<ApiResponse<List<Object>>> dues() {
        return ResponseEntity.ok(ApiResponse.success(Collections.emptyList()));
    }
}
