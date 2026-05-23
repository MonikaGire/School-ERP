package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.AcademicYear;
import com.schoolerp.entity.HostelAllotment;
import com.schoolerp.entity.HostelRoom;
import com.schoolerp.entity.Student;
import com.schoolerp.exception.BadRequestException;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.AcademicYearRepository;
import com.schoolerp.repository.HostelAllotmentRepository;
import com.schoolerp.repository.HostelRoomRepository;
import com.schoolerp.repository.StudentRepository;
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
@RequestMapping("/api/hostel")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Hostel")
public class HostelController {

    private final HostelRoomRepository roomRepo;
    private final HostelAllotmentRepository allotmentRepo;
    private final StudentRepository studentRepo;
    private final AcademicYearRepository academicYearRepo;

    // ---- Rooms ----

    @GetMapping("/rooms")
    public ResponseEntity<ApiResponse<List<HostelRoom>>> listRooms() {
        return ResponseEntity.ok(ApiResponse.success(
                roomRepo.findAll().stream().filter(r -> !r.isDeleted()).toList()));
    }

    @PostMapping("/rooms")
    @Transactional
    public ResponseEntity<ApiResponse<HostelRoom>> createRoom(@RequestBody Map<String, Object> body) {
        HostelRoom room = HostelRoom.builder()
                .roomNumber(body.get("roomNumber").toString())
                .roomType(body.containsKey("roomType") && body.get("roomType") != null
                        ? HostelRoom.RoomType.valueOf(body.get("roomType").toString())
                        : HostelRoom.RoomType.DOUBLE)
                .floor(body.containsKey("floor") && body.get("floor") != null
                        ? Integer.valueOf(body.get("floor").toString()) : null)
                .block(body.containsKey("block") ? (String) body.get("block") : null)
                .capacity(body.containsKey("capacity") && body.get("capacity") != null
                        ? Integer.valueOf(body.get("capacity").toString()) : null)
                .occupied(0)
                .monthlyFee(body.containsKey("monthlyFee") && body.get("monthlyFee") != null
                        ? new BigDecimal(body.get("monthlyFee").toString()) : null)
                .status(HostelRoom.RoomStatus.AVAILABLE)
                .build();
        return ResponseEntity.ok(ApiResponse.success("Room created", roomRepo.save(room)));
    }

    @PutMapping("/rooms/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<HostelRoom>> updateRoom(@PathVariable Long id,
                                                               @RequestBody Map<String, Object> body) {
        HostelRoom room = roomRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("HostelRoom", id));
        if (body.containsKey("roomNumber")) room.setRoomNumber(body.get("roomNumber").toString());
        if (body.containsKey("roomType") && body.get("roomType") != null)
            room.setRoomType(HostelRoom.RoomType.valueOf(body.get("roomType").toString()));
        if (body.containsKey("capacity") && body.get("capacity") != null)
            room.setCapacity(Integer.valueOf(body.get("capacity").toString()));
        if (body.containsKey("monthlyFee") && body.get("monthlyFee") != null)
            room.setMonthlyFee(new BigDecimal(body.get("monthlyFee").toString()));
        if (body.containsKey("status") && body.get("status") != null)
            room.setStatus(HostelRoom.RoomStatus.valueOf(body.get("status").toString()));
        return ResponseEntity.ok(ApiResponse.success("Updated", roomRepo.save(room)));
    }

    // ---- Allotments ----

    @GetMapping("/allotments")
    public ResponseEntity<ApiResponse<List<HostelAllotment>>> listAllotments(
            @RequestParam Long academicYearId,
            @RequestParam(required = false, defaultValue = "ACTIVE") String status) {
        return ResponseEntity.ok(ApiResponse.success(
                allotmentRepo.findByAcademicYearIdAndStatusAndIsDeletedFalse(
                        academicYearId, HostelAllotment.AllotmentStatus.valueOf(status))));
    }

    @PostMapping("/allotments")
    @Transactional
    public ResponseEntity<ApiResponse<HostelAllotment>> allot(@RequestBody Map<String, Object> body) {
        Long studentId = Long.valueOf(body.get("studentId").toString());
        Long roomId = Long.valueOf(body.get("roomId").toString());
        Long academicYearId = Long.valueOf(body.get("academicYearId").toString());

        Student student = studentRepo.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", studentId));
        HostelRoom room = roomRepo.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("HostelRoom", roomId));
        AcademicYear academicYear = academicYearRepo.findById(academicYearId)
                .orElseThrow(() -> new ResourceNotFoundException("AcademicYear", academicYearId));

        if (room.getCapacity() != null && room.getOccupied() >= room.getCapacity())
            throw new BadRequestException("Room is full");

        HostelAllotment allotment = HostelAllotment.builder()
                .student(student)
                .room(room)
                .academicYear(academicYear)
                .allotmentDate(body.containsKey("allotmentDate") && body.get("allotmentDate") != null
                        ? LocalDate.parse(body.get("allotmentDate").toString()) : LocalDate.now())
                .status(HostelAllotment.AllotmentStatus.ACTIVE)
                .remarks(body.containsKey("remarks") ? (String) body.get("remarks") : null)
                .build();

        room.setOccupied(room.getOccupied() + 1);
        if (room.getCapacity() != null && room.getOccupied() >= room.getCapacity())
            room.setStatus(HostelRoom.RoomStatus.FULL);
        roomRepo.save(room);

        return ResponseEntity.ok(ApiResponse.success("Room allotted", allotmentRepo.save(allotment)));
    }

    @PutMapping("/allotments/{id}/vacate")
    @Transactional
    public ResponseEntity<ApiResponse<HostelAllotment>> vacate(@PathVariable Long id,
                                                                @RequestBody(required = false) Map<String, Object> body) {
        HostelAllotment allotment = allotmentRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("HostelAllotment", id));

        allotment.setStatus(HostelAllotment.AllotmentStatus.VACATED);
        allotment.setVacateDate(body != null && body.containsKey("vacateDate") && body.get("vacateDate") != null
                ? LocalDate.parse(body.get("vacateDate").toString()) : LocalDate.now());

        HostelRoom room = allotment.getRoom();
        int newOccupied = Math.max(0, room.getOccupied() - 1);
        room.setOccupied(newOccupied);
        if (room.getStatus() == HostelRoom.RoomStatus.FULL)
            room.setStatus(HostelRoom.RoomStatus.AVAILABLE);
        roomRepo.save(room);

        return ResponseEntity.ok(ApiResponse.success("Vacated", allotmentRepo.save(allotment)));
    }
}
