package com.schoolerp.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "admission_enquiries")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AdmissionEnquiry extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String enquiryNumber;

    @Column(nullable = false)
    private String applicantName;

    private LocalDate dateOfBirth;

    @Enumerated(EnumType.STRING)
    private Gender gender;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "applying_for_class")
    private SchoolClass applyingForClass;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "academic_year_id")
    private AcademicYear academicYear;

    private String fatherName;
    private String motherName;

    @Column(nullable = false)
    private String phone;

    private String email;
    private String previousSchool;
    private LocalDate enquiryDate;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private EnquiryStatus status = EnquiryStatus.NEW;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private EnquirySource source = EnquirySource.WALK_IN;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to")
    private Staff assignedTo;

    private LocalDate followUpDate;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    public enum Gender { MALE, FEMALE, OTHER }
    public enum EnquiryStatus { NEW, CONTACTED, FORM_ISSUED, FORM_SUBMITTED, TEST_SCHEDULED, ADMITTED, REJECTED, WAITLISTED }
    public enum EnquirySource { WALK_IN, PHONE, WEBSITE, REFERRAL, SOCIAL_MEDIA }
}
