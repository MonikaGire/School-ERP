package com.schoolerp.dto.request;

import com.schoolerp.entity.Subject;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class SubjectRequest {
    @NotBlank private String name;
    @NotBlank private String code;
    private Subject.SubjectType subjectType = Subject.SubjectType.THEORY;
    private Long classId;
    private BigDecimal passMarks;
    private BigDecimal maxMarks;
    private boolean isOptional = false;
}
