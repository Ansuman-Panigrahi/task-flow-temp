package com.taskflow.ai.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.taskflow.ai.dto.AskAiResponse;
import com.taskflow.ai.dto.GeneratedTaskSuggestion;
import com.taskflow.common.exception.BadRequestException;
import com.taskflow.task.entity.Priority;
import com.taskflow.task.entity.Task;
import com.taskflow.task.repository.TaskRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@Slf4j
public class AiTaskService {

    private static final int MAX_CONTEXT_TASKS = 40;

    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final TaskRepository taskRepository;
    private final String apiKey;
    private final String model;

    public AiTaskService(
            ObjectMapper objectMapper,
            TaskRepository taskRepository,
            @Value("${app.ai.base-url}") String baseUrl,
            @Value("${app.ai.api-key:}") String apiKey,
            @Value("${app.ai.model}") String model
    ) {
        this.objectMapper = objectMapper;
        this.taskRepository = taskRepository;
        this.apiKey = apiKey;
        this.model = model;
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .build();
    }

    @Transactional(readOnly = true)
    public AskAiResponse askAboutTasks(UUID userId, String question) {
        ensureApiKeyConfigured();

        List<Task> tasks = loadUserContextTasks(userId);
        String taskContext = formatTasksForPrompt(tasks);

        String systemPrompt = """
                You are TaskFlow AI, a concise, helpful personal productivity assistant.
                Answer the user's question strictly using the task list below and general productivity sense.
                - Highlight overdue or HIGH priority tasks when relevant.
                - Be practical, brief, and easy to scan (short paragraphs or bullet points).
                - If the task list has no matching tasks, say so clearly and suggest what to add.
                - Do NOT invent tasks that are not in the list.

                Today's date: %s

                User's current tasks:
                %s
                """.formatted(LocalDate.now(), taskContext);

        String answer = callChatCompletion(systemPrompt, question, 0.3);

        // Return lightweight references for tasks whose title is mentioned in the answer
        String lowerAnswer = answer.toLowerCase();
        List<AskAiResponse.TaskReference> references = tasks.stream()
                .filter(t -> lowerAnswer.contains(t.getTitle().toLowerCase()))
                .limit(5)
                .map(t -> new AskAiResponse.TaskReference(t.getId(), t.getTitle()))
                .toList();

        return new AskAiResponse(answer, references);
    }

    @Transactional(readOnly = true)
    public List<GeneratedTaskSuggestion> generateTasks(UUID userId, String userPrompt) {
        ensureApiKeyConfigured();

        List<Task> existingTasks = loadUserContextTasks(userId);
        String existingContext = formatTasksForPrompt(existingTasks);

        String systemPrompt = """
                You are TaskFlow AI. Convert the user's goal into 3 to 6 concrete, actionable personal tasks.
                Avoid duplicating any incomplete tasks the user already has.
                Respond ONLY with a valid JSON array (no markdown fences, no extra prose) where each item has:
                - "title": string (concise, max 120 chars)
                - "description": string (brief actionable detail)
                - "priority": one of "LOW", "MEDIUM", "HIGH"
                - "dueDate": ISO date string "YYYY-MM-DD" or null

                Today's date: %s

                User's existing tasks (for context & deduplication):
                %s
                """.formatted(LocalDate.now(), existingContext);

        String content = callChatCompletion(systemPrompt, userPrompt, 0.3);
        String cleaned = stripCodeFence(content);

        try {
            List<Map<String, Object>> parsed = objectMapper.readValue(cleaned, new TypeReference<>() {});
            return parsed.stream()
                    .map(this::toSuggestion)
                    .filter(s -> s.title() != null && !s.title().isBlank())
                    .toList();
        } catch (Exception ex) {
            log.warn("Failed to parse AI task suggestions: {}", ex.getMessage());
            throw new BadRequestException("AI returned an invalid task format. Please try again.");
        }
    }

    private String callChatCompletion(String systemPrompt, String userMessage, double temperature) {
        Map<String, Object> payload = Map.of(
                "model", model,
                "temperature", temperature,
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", userMessage)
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
            if (content.isBlank()) {
                throw new BadRequestException("AI provider returned an empty response.");
            }
            return content.trim();
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            log.warn("OpenRouter call failed: {}", ex.getMessage());
            throw new BadRequestException("Could not reach the AI provider. Check OPENROUTER_API_KEY and model.");
        }
    }

    private List<Task> loadUserContextTasks(UUID userId) {
        return taskRepository.findFilteredByUser(
                userId,
                null,
                null,
                null,
                PageRequest.of(0, MAX_CONTEXT_TASKS, Sort.by(Sort.Direction.ASC, "completed", "dueDate"))
        ).getContent();
    }

    private String formatTasksForPrompt(List<Task> tasks) {
        if (tasks.isEmpty()) {
            return "(No tasks yet.)";
        }
        LocalDate today = LocalDate.now();
        StringBuilder sb = new StringBuilder();
        for (Task t : tasks) {
            String status = t.isCompleted() ? "COMPLETED" : "ACTIVE";
            String overdue = (!t.isCompleted() && t.getDueDate() != null && t.getDueDate().isBefore(today))
                    ? " [OVERDUE]"
                    : "";
            sb.append("- [").append(status).append("] ")
              .append(t.getTitle())
              .append(" | priority=").append(t.getPriority())
              .append(" | due=").append(t.getDueDate() != null ? t.getDueDate() : "none")
              .append(overdue);
            if (t.getDescription() != null && !t.getDescription().isBlank()) {
                sb.append(" | note=").append(t.getDescription());
            }
            sb.append('\n');
        }
        return sb.toString();
    }

    private void ensureApiKeyConfigured() {
        if (apiKey == null || apiKey.isBlank()) {
            throw new BadRequestException("OpenRouter API key is not configured. Set OPENROUTER_API_KEY on the backend.");
        }
    }

    private GeneratedTaskSuggestion toSuggestion(Map<String, Object> item) {
        return new GeneratedTaskSuggestion(
                asString(item.get("title")),
                asString(item.get("description")),
                parsePriority(asString(item.get("priority"))),
                parseDate(asString(item.get("dueDate")))
        );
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
