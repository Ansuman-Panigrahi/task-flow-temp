package com.taskflow.admin.dto;

import com.taskflow.task.entity.Priority;
import com.taskflow.task.entity.Task;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record AdminTaskResponse(
        UUID id,
        String title,
        String description,
        boolean completed,
        Priority priority,
        LocalDate dueDate,
        UUID ownerId,
        String ownerName,
        String ownerEmail,
        Instant createdAt
) {
    public static AdminTaskResponse from(Task task) {
        return new AdminTaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.isCompleted(),
                task.getPriority(),
                task.getDueDate(),
                task.getUser().getId(),
                task.getUser().getName(),
                task.getUser().getEmail(),
                task.getCreatedAt()
        );
    }
}
