package com.taskflow.ai.controller;

import com.taskflow.ai.dto.GenerateTasksRequest;
import com.taskflow.ai.dto.GeneratedTaskSuggestion;
import com.taskflow.ai.service.AiTaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
@Tag(name = "AI Suggestions", description = "Generate task suggestions using OpenRouter")
public class AiTaskController {

    private final AiTaskService aiTaskService;

    @PostMapping("/generate-tasks")
    @Operation(summary = "Generate structured task suggestions from a natural-language prompt (does not auto-save)")
    public ResponseEntity<List<GeneratedTaskSuggestion>> generateTasks(
            @Valid @RequestBody GenerateTasksRequest request
    ) {
        return ResponseEntity.ok(aiTaskService.generateTasks(request.prompt()));
    }
}
