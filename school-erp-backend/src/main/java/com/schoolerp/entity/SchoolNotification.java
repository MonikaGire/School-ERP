package com.schoolerp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SchoolNotification extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String message;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private NotificationType type = NotificationType.INFO;

    @Builder.Default
    @Column(name = "is_read")
    private boolean isRead = false;

    private LocalDateTime readAt;
    private String actionUrl;

    public enum NotificationType { INFO, WARNING, SUCCESS, ERROR, FEE_REMINDER, ATTENDANCE, EXAM, NOTICE }
}
