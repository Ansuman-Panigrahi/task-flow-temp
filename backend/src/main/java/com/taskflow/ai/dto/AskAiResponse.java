package com.taskflow.ai.dto;

import java.util.List;
import java.util.UUID;

public record AskAiResponse(
        String answer,
        List<TaskReference> referencedTasks
) {
    public record TaskReference(UUID id, String title) {
    }
}
