package com.example.steriltrack.dto;

import com.example.steriltrack.model.SterilizationStatus;

import java.time.LocalDateTime;

public record SterilizationOrderResponse(
        Long id,
        String instrumentSet,
        String hospitalArea,
        String responsibleTechnician,
        String method,
        SterilizationStatus status,
        Integer priority,
        LocalDateTime receivedAt,
        LocalDateTime dueAt,
        String observations,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
