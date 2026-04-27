package com.example.steriltrack.dto;

import com.example.steriltrack.model.SterilizationStatus;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record SterilizationOrderRequest(
        @NotBlank @Size(max = 120) String instrumentSet,
        @NotBlank @Size(max = 80) String hospitalArea,
        @NotBlank @Size(max = 80) String responsibleTechnician,
        @NotBlank @Size(max = 40) String method,
        @NotNull SterilizationStatus status,
        @NotNull @Min(1) @Max(5) Integer priority,
        @NotNull @PastOrPresent LocalDateTime receivedAt,
        @FutureOrPresent LocalDateTime dueAt,
        @Size(max = 500) String observations
) {
}
