package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.AcademicYear;
import com.schoolerp.entity.Section;
import com.schoolerp.entity.Staff;
import com.schoolerp.entity.Subject;
import com.schoolerp.entity.TimetableEntry;
import com.schoolerp.entity.TimetableSlot;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.AcademicYearRepository;
import com.schoolerp.repository.SectionRepository;
import com.schoolerp.repository.StaffRepository;
import com.schoolerp.repository.SubjectRepository;
import com.schoolerp.repository.TimetableEntryRepository;
import com.schoolerp.repository.TimetableSlotRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/timetable")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Timetable")
public class TimetableController {

    private final TimetableSlotRepository slotRepo;
    private final TimetableEntryRepository entryRepo;
    private final SectionRepository sectionRepo;
    private final StaffRepository staffRepo;
    private final SubjectRepository subjectRepo;
    private final AcademicYearRepository academicYearRepo;

    @GetMapping("/slots")
    public ResponseEntity<ApiResponse<List<TimetableSlot>>> listSlots() {
        return ResponseEntity.ok(ApiResponse.success(
                slotRepo.findAll().stream().filter(s -> !s.isDeleted()).toList()));
    }

    @PostMapping("/slots")
    @Transactional
    public ResponseEntity<ApiResponse<TimetableSlot>> createSlot(@RequestBody Map<String, Object> body) {
        TimetableSlot slot = TimetableSlot.builder()
                .slotNumber(body.containsKey("slotNumber") && body.get("slotNumber") != null
                        ? Integer.valueOf(body.get("slotNumber").toString()) : null)
                .slotName(body.containsKey("slotName") ? (String) body.get("slotName") : null)
                .startTime(body.containsKey("startTime") && body.get("startTime") != null
                        ? LocalTime.parse(body.get("startTime").toString()) : null)
                .endTime(body.containsKey("endTime") && body.get("endTime") != null
                        ? LocalTime.parse(body.get("endTime").toString()) : null)
                .slotType(body.containsKey("slotType") && body.get("slotType") != null
                        ? TimetableSlot.SlotType.valueOf(body.get("slotType").toString())
                        : TimetableSlot.SlotType.PERIOD)
                .dayOfWeek(body.containsKey("dayOfWeek") && body.get("dayOfWeek") != null
                        ? TimetableSlot.DayOfWeek.valueOf(body.get("dayOfWeek").toString()) : null)
                .build();
        return ResponseEntity.ok(ApiResponse.success("Slot created", slotRepo.save(slot)));
    }

    @GetMapping("/section/{sectionId}")
    public ResponseEntity<ApiResponse<List<TimetableEntry>>> bySection(
            @PathVariable Long sectionId,
            @RequestParam Long academicYearId) {
        return ResponseEntity.ok(ApiResponse.success(
                entryRepo.findBySectionIdAndAcademicYearIdAndIsDeletedFalse(sectionId, academicYearId)));
    }

    @GetMapping("/staff/{staffId}")
    public ResponseEntity<ApiResponse<List<TimetableEntry>>> byStaff(
            @PathVariable Long staffId,
            @RequestParam Long academicYearId) {
        return ResponseEntity.ok(ApiResponse.success(
                entryRepo.findByStaffIdAndAcademicYearIdAndIsDeletedFalse(staffId, academicYearId)));
    }

    @PostMapping("/entries")
    @Transactional
    public ResponseEntity<ApiResponse<List<TimetableEntry>>> upsertEntries(
            @RequestBody List<Map<String, Object>> entries) {
        List<TimetableEntry> saved = entries.stream().map(body -> {
            Long slotId = Long.valueOf(body.get("slotId").toString());
            Long sectionId = Long.valueOf(body.get("sectionId").toString());
            Long subjectId = Long.valueOf(body.get("subjectId").toString());
            Long staffId = Long.valueOf(body.get("staffId").toString());
            Long academicYearId = Long.valueOf(body.get("academicYearId").toString());

            TimetableSlot slot = slotRepo.findById(slotId)
                    .orElseThrow(() -> new ResourceNotFoundException("TimetableSlot", slotId));
            Section section = sectionRepo.findById(sectionId)
                    .orElseThrow(() -> new ResourceNotFoundException("Section", sectionId));
            Subject subject = subjectRepo.findById(subjectId)
                    .orElseThrow(() -> new ResourceNotFoundException("Subject", subjectId));
            Staff staff = staffRepo.findById(staffId)
                    .orElseThrow(() -> new ResourceNotFoundException("Staff", staffId));
            AcademicYear academicYear = academicYearRepo.findById(academicYearId)
                    .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", academicYearId));

            TimetableEntry entry = TimetableEntry.builder()
                    .slot(slot)
                    .section(section)
                    .subject(subject)
                    .staff(staff)
                    .academicYear(academicYear)
                    .roomNumber(body.containsKey("roomNumber") ? (String) body.get("roomNumber") : null)
                    .build();
            return entryRepo.save(entry);
        }).toList();
        return ResponseEntity.ok(ApiResponse.success("Entries saved", saved));
    }

    @DeleteMapping("/entries/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> deleteEntry(@PathVariable Long id) {
        TimetableEntry entry = entryRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TimetableEntry", id));
        entry.softDelete();
        entryRepo.save(entry);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }
}
