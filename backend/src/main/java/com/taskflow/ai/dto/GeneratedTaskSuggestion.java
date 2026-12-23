package com.taskflow.ai.dto;

import com.taskflow.task.entity.Priority;

import java.time.LocalDate;

public record GeneratedTaskSuggestion(
        String title,
        String description,
        Priority priority,
        LocalDate dueDate
) {
}
