package com.reme.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

/**
 * Create Reflection DTO.
 */
public class CreateReflectionRequest {

    @NotBlank(message = "Reflection content is required")
    private String content;

    @Min(value = 1, message = "Growth score must be at least 1")
    @Max(value = 10, message = "Growth score must be at most 10")
    private int growthScore;

    // ---- Getters & Setters ----

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public int getGrowthScore() { return growthScore; }
    public void setGrowthScore(int growthScore) { this.growthScore = growthScore; }
}
