package com.taskflow.ai.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.taskflow.ai.dto.GeneratedTaskSuggestion;
import com.taskflow.common.exception.BadRequestException;
import com.taskflow.task.entity.Priority;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class AiTaskService {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final String apiKey;
    private final String model;

    public AiTaskService(
            ObjectMapper objectMapper,
            @Value("${app.ai.base-url}") String baseUrl,
            @Value("${app.ai.api-key:}") String apiKey,
            @Value("${app.ai.model}") String model
    ) {
        this.objectMapper = objectMapper;
        this.apiKey = apiKey;
        this.model = model;
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .build();
    }

    public List<GeneratedTaskSuggestion> generateTasks(String userPrompt) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new BadRequestException("OpenRouter API key is not configured on the backend (OPENROUTER_API_KEY).");
        }

        String systemPrompt = """
                You are a productivity assistant. Convert the user's goal into 3 to 6 concrete personal tasks.
                Respond ONLY with a valid JSON array (no markdown fences) where each item has:
                - "title": string (concise, max 120 chars)
                - "description": string (brief actionable detail)
                - "priority": one of "LOW", "MEDIUM", "HIGH"
                - "dueDate": ISO date string "YYYY-MM-DD" or null
                Today's date is %s.
                """.formatted(LocalDate.now());

        Map<String, Object> payload = Map.of(
                "model", model,
                "temperature", 0.3,
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", userPrompt)
                )
        );

        try {
            String rawResponse = restClient.post()
                    .uri("/chat/completions")
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(rawResponse);
            String content = root.path("choices").path(0).path("message").path("content").asText("");
            String cleaned = stripCodeFence(content);

            List<Map<String, Object>> parsed = objectMapper.readValue(cleaned, new TypeReference<>() {});
            return parsed.stream()
                    .map(this::toSuggestion)
                    .filter(s -> s.title() != null && !s.title().isBlank())
                    .toList();
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            log.warn("Failed to generate tasks via OpenRouter: {}", ex.getMessage());
            throw new BadRequestException("Could not generate task suggestions from AI provider.");
        }
    }

    private GeneratedTaskSuggestion toSuggestion(Map<String, Object> item) {
        String title = asString(item.get("title"));
        String description = asString(item.get("description"));
        Priority priority = parsePriority(asString(item.get("priority")));
        LocalDate dueDate = parseDate(asString(item.get("dueDate")));
        return new GeneratedTaskSuggestion(title, description, priority, dueDate);
    }

    private String asString(Object value) {
        return value == null ? null : value.toString().trim();
    }

    private Priority parsePriority(String raw) {
        if (raw == null) return Priority.MEDIUM;
        try {
            return Priority.valueOf(raw.toUpperCase());
        } catch (IllegalArgumentException ex) {
            return Priority.MEDIUM;
        }
    }

    private LocalDate parseDate(String raw) {
        if (raw == null || raw.isBlank() || "null".equalsIgnoreCase(raw)) return null;
        try {
            return LocalDate.parse(raw);
        } catch (Exception ex) {
            return null;
        }
    }

    private String stripCodeFence(String content) {
        String trimmed = content.trim();
        if (trimmed.startsWith("```")) {
            trimmed = trimmed.replaceFirst("^```(?:json)?\\s*", "");
            trimmed = trimmed.replaceFirst("\\s*```$", "");
        }
        return trimmed.trim();
    }
}
