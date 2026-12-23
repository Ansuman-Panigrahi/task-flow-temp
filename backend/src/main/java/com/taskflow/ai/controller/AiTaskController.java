package com.taskflow.ai.controller;

import com.taskflow.ai.dto.AskAiRequest;
import com.taskflow.ai.dto.AskAiResponse;
import com.taskflow.ai.dto.GenerateTasksRequest;
import com.taskflow.ai.dto.GeneratedTaskSuggestion;
import com.taskflow.ai.service.AiTaskService;
import com.taskflow.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
@Tag(name = "AI Assistant", description = "Prompt-engineered OpenRouter assistant grounded in the user's tasks")
public class AiTaskController {

    private final AiTaskService aiTaskService;

    @PostMapping("/ask")
    @Operation(summary = "Ask a question grounded in the authenticated user's current tasks")
    public ResponseEntity<AskAiResponse> ask(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AskAiRequest request
    ) {
        return ResponseEntity.ok(aiTaskService.askAboutTasks(principal.getId(), request.question()));
    }

    @PostMapping("/generate-tasks")
    @Operation(summary = "Generate structured task suggestions from a prompt using existing tasks as context")
    public ResponseEntity<List<GeneratedTaskSuggestion>> generateTasks(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody GenerateTasksRequest request
    ) {
        return ResponseEntity.ok(aiTaskService.generateTasks(principal.getId(), request.prompt()));
    }
}
