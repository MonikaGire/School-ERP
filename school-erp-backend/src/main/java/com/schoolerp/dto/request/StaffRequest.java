package com.schoolerp.dto.request;

import com.schoolerp.entity.Staff;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class StaffRequest {
    @NotBlank private String firstName;
    @NotBlank private String lastName;
    @NotBlank private String employeeCode;
    private Staff.Gender gender;
    private LocalDate dateOfBirth;
    private LocalDate dateOfJoining;
    private String designation;
    private String department;
    private Staff.StaffType staffType = Staff.StaffType.TEACHING;
    private String qualification;
    private Integer experienceYears = 0;
    private String phone;
    private String email;
    private String address;
    private BigDecimal salaryBasic;
    private String bloodGroup;
    private String aadharNumber;
    private String panNumber;
    private String bankAccount;
    private String bankName;
    private String ifscCode;
    // User account
    private String username;
    private String password;
}
