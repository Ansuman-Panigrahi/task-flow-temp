package com.taskflow.task.service;

import com.taskflow.common.exception.BadRequestException;
import com.taskflow.common.exception.ResourceNotFoundException;
import com.taskflow.task.dto.CreateTaskRequest;
import com.taskflow.task.dto.TaskResponse;
import com.taskflow.task.entity.Priority;
import com.taskflow.task.entity.Task;
import com.taskflow.task.repository.TaskRepository;
import com.taskflow.user.entity.AuthProvider;
import com.taskflow.user.entity.Role;
import com.taskflow.user.entity.User;
import com.taskflow.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private TaskService taskService;

    private UUID userId;
    private User owner;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        owner = User.builder()
                .id(userId)
                .name("Test User")
                .email("user@example.com")
                .provider(AuthProvider.GOOGLE)
                .providerId("google-123")
                .role(Role.USER)
                .build();
    }

    @Test
    void createTask_shouldSaveAndReturnResponse() {
        CreateTaskRequest req = new CreateTaskRequest("Buy milk", "2% organic", Priority.MEDIUM, LocalDate.now());
        Task saved = Task.builder()
                .id(UUID.randomUUID())
                .title("Buy milk")
                .description("2% organic")
                .priority(Priority.MEDIUM)
                .dueDate(req.dueDate())
                .completed(false)
                .user(owner)
                .build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(owner));
        when(taskRepository.save(any(Task.class))).thenReturn(saved);

        TaskResponse response = taskService.createTask(userId, req);

        assertEquals("Buy milk", response.title());
        assertFalse(response.completed());
        assertEquals(Priority.MEDIUM, response.priority());
    }

    @Test
    void getTask_shouldThrowNotFoundWhenNotOwned() {
        UUID taskId = UUID.randomUUID();
        when(taskRepository.findByIdAndUserId(taskId, userId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> taskService.getTask(userId, taskId));
    }

    @Test
    void toggleComplete_shouldFlipCompletionFlag() {
        UUID taskId = UUID.randomUUID();
        Task task = Task.builder()
                .id(taskId)
                .title("Write tests")
                .priority(Priority.HIGH)
                .completed(false)
                .user(owner)
                .build();

        when(taskRepository.findByIdAndUserId(taskId, userId)).thenReturn(Optional.of(task));
        when(taskRepository.save(any(Task.class))).thenAnswer(inv -> inv.getArgument(0));

        TaskResponse response = taskService.toggleComplete(userId, taskId);

        assertTrue(response.completed());
        verify(taskRepository).save(task);
    }

    @Test
    void listTasks_shouldRejectInvalidStatus() {
        assertThrows(
                BadRequestException.class,
                () -> taskService.listTasks(userId, "INVALID", null, null, Pageable.unpaged())
        );
    }
}
