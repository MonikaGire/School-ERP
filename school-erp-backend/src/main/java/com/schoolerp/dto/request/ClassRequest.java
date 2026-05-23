package com.schoolerp.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ClassRequest {
    @NotBlank private String name;
    private Integer numericValue;
    private String description;
}
