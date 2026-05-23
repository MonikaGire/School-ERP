package com.schoolerp.controller;

import com.schoolerp.dto.response.ApiResponse;
import com.schoolerp.entity.SchoolNotification;
import com.schoolerp.exception.ResourceNotFoundException;
import com.schoolerp.repository.SchoolNotificationRepository;
import com.schoolerp.repository.UserRepository;
import com.schoolerp.security.UserPrincipal;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Notifications")
public class NotificationController {

    private final SchoolNotificationRepository notificationRepo;
    private final UserRepository userRepo;

    @GetMapping
    public ResponseEntity<ApiResponse<List<SchoolNotification>>> list(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(
                notificationRepo.findByUserIdAndIsDeletedFalseOrderByCreatedAtDesc(principal.getId())));
    }

    @PutMapping("/mark-read")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> markAllRead(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<SchoolNotification> notifications =
                notificationRepo.findByUserIdAndIsDeletedFalseOrderByCreatedAtDesc(principal.getId());
        notifications.forEach(n -> {
            if (!n.isRead()) {
                n.setRead(true);
                n.setReadAt(LocalDateTime.now());
            }
        });
        notificationRepo.saveAll(notifications);
        return ResponseEntity.ok(ApiResponse.success("All marked as read", null));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Map<String, Long>>> unreadCount(
            @AuthenticationPrincipal UserPrincipal principal) {
        long count = notificationRepo.countByUserIdAndIsReadFalseAndIsDeletedFalse(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(Map.of("count", count)));
    }
}
