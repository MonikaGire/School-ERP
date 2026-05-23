package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.dto.response.PageResponse;
import com.schoolerp.entity.Notice;
import com.schoolerp.entity.SchoolClass;
import com.schoolerp.entity.Staff;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.ClassRepository;
import com.schoolerp.repository.NoticeRepository;
import com.schoolerp.repository.StaffRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/notices")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Notices")
public class NoticeController {

    private final NoticeRepository noticeRepo;
    private final StaffRepository staffRepo;
    private final ClassRepository classRepo;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<Notice>>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false, defaultValue = "false") boolean publishedOnly) {
        var pageable = PageRequest.of(page, size);
        var result = publishedOnly
                ? noticeRepo.findByIsPublishedTrueAndIsDeletedFalseOrderByPublishDateDesc(pageable)
                : noticeRepo.findByIsDeletedFalseOrderByCreatedAtDesc(pageable);
        return ResponseEntity.ok(ApiResponse.success(PageResponse.of(result)));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<Notice>> create(@RequestBody Map<String, Object> body) {
        Staff createdByStaff = null;
        if (body.containsKey("createdByStaffId") && body.get("createdByStaffId") != null) {
            Long staffId = Long.valueOf(body.get("createdByStaffId").toString());
            createdByStaff = staffRepo.findById(staffId)
                    .orElseThrow(() -> new ResourceNotFoundException("Staff", staffId));
        }
        SchoolClass schoolClass = null;
        if (body.containsKey("classId") && body.get("classId") != null) {
            Long classId = Long.valueOf(body.get("classId").toString());
            schoolClass = classRepo.findById(classId)
                    .orElseThrow(() -> new ResourceNotFoundException("SchoolClass", classId));
        }

        Notice notice = Notice.builder()
                .title(body.get("title").toString())
                .content(body.get("content").toString())
                .noticeType(body.containsKey("noticeType") && body.get("noticeType") != null
                        ? Notice.NoticeType.valueOf(body.get("noticeType").toString())
                        : Notice.NoticeType.GENERAL)
                .targetAudience(body.containsKey("targetAudience") && body.get("targetAudience") != null
                        ? Notice.TargetAudience.valueOf(body.get("targetAudience").toString())
                        : Notice.TargetAudience.ALL)
                .schoolClass(schoolClass)
                .publishDate(body.containsKey("publishDate") && body.get("publishDate") != null
                        ? LocalDate.parse(body.get("publishDate").toString()) : null)
                .expiryDate(body.containsKey("expiryDate") && body.get("expiryDate") != null
                        ? LocalDate.parse(body.get("expiryDate").toString()) : null)
                .isPublished(false)
                .attachment(body.containsKey("attachment") ? (String) body.get("attachment") : null)
                .createdByStaff(createdByStaff)
                .build();
        return ResponseEntity.ok(ApiResponse.success("Notice created", noticeRepo.save(notice)));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Notice>> update(@PathVariable Long id,
                                                       @RequestBody Map<String, Object> body) {
        Notice notice = noticeRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notice", id));
        if (body.containsKey("title")) notice.setTitle(body.get("title").toString());
        if (body.containsKey("content")) notice.setContent(body.get("content").toString());
        if (body.containsKey("noticeType") && body.get("noticeType") != null)
            notice.setNoticeType(Notice.NoticeType.valueOf(body.get("noticeType").toString()));
        if (body.containsKey("targetAudience") && body.get("targetAudience") != null)
            notice.setTargetAudience(Notice.TargetAudience.valueOf(body.get("targetAudience").toString()));
        if (body.containsKey("publishDate") && body.get("publishDate") != null)
            notice.setPublishDate(LocalDate.parse(body.get("publishDate").toString()));
        if (body.containsKey("expiryDate") && body.get("expiryDate") != null)
            notice.setExpiryDate(LocalDate.parse(body.get("expiryDate").toString()));
        return ResponseEntity.ok(ApiResponse.success("Updated", noticeRepo.save(notice)));
    }

    @PutMapping("/{id}/publish")
    @Transactional
    public ResponseEntity<ApiResponse<Notice>> publish(@PathVariable Long id) {
        Notice notice = noticeRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notice", id));
        notice.setPublished(true);
        if (notice.getPublishDate() == null) notice.setPublishDate(LocalDate.now());
        return ResponseEntity.ok(ApiResponse.success("Published", noticeRepo.save(notice)));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Notice notice = noticeRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notice", id));
        notice.softDelete();
        noticeRepo.save(notice);
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }
}
