package com.schoolerp.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SectionRequest {
    @NotNull private Long classId;
    @NotBlank private String name;
    @NotNull private Long academicYearId;
    private Integer capacity = 40;
    private Long classTeacherId;
}
