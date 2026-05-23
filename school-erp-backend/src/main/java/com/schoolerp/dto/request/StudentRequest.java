package com.schoolerp.dto.request;

import com.schoolerp.entity.Student;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDate;

@Data
public class StudentRequest {
    @NotBlank private String firstName;
    @NotBlank private String lastName;
    @NotBlank private String admissionNumber;
    private Student.Gender gender;
    private LocalDate dateOfBirth;
    private String bloodGroup;
    private String religion;
    private String caste;
    private String nationality;
    private String aadharNumber;
    private String phone;
    private String email;
    private String address;
    private String city;
    private String state;
    private String pincode;
    // Parent info
    private String fatherName;
    private String fatherPhone;
    private String fatherEmail;
    private String fatherOccupation;
    private String motherName;
    private String motherPhone;
    private String motherEmail;
    private String motherOccupation;
    private String guardianName;
    private String guardianPhone;
    private String guardianRelation;
    // Academic
    private LocalDate admissionDate;
    private String previousSchool;
    private Student.Status status = Student.Status.ACTIVE;
}
