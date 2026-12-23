package com.taskflow.admin.service;

import com.taskflow.admin.dto.AdminOverviewResponse;
import com.taskflow.admin.dto.AdminTaskResponse;
import com.taskflow.admin.dto.AdminUserSummaryResponse;
import com.taskflow.common.exception.BadRequestException;
import com.taskflow.common.exception.ResourceNotFoundException;
import com.taskflow.task.entity.Task;
import com.taskflow.task.repository.TaskRepository;
import com.taskflow.user.entity.Role;
import com.taskflow.user.entity.User;
import com.taskflow.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;

    @Transactional(readOnly = true)
    public AdminOverviewResponse getOverview() {
        long totalUsers = userRepository.count();
        long adminCount = userRepository.countByRole(Role.ADMIN);
        long totalTasks = taskRepository.count();
        long completedTasks = taskRepository.countByCompleted(true);
        long pendingTasks = totalTasks - completedTasks;
        long overdueTasks = taskRepository.countByCompletedFalseAndDueDateBefore(LocalDate.now());

        return new AdminOverviewResponse(
                totalUsers,
                adminCount,
                totalTasks,
                completedTasks,
                pendingTasks,
                overdueTasks
        );
    }

    @Transactional(readOnly = true)
    public List<AdminUserSummaryResponse> listUsers() {
        return userRepository.findAll().stream()
                .map(user -> new AdminUserSummaryResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getPicture(),
                        user.getRole(),
                        taskRepository.countByUserId(user.getId()),
                        user.getCreatedAt()
                ))
                .toList();
    }

    @Transactional
    public AdminUserSummaryResponse updateUserRole(UUID actorId, UUID targetUserId, Role newRole) {
        if (actorId.equals(targetUserId) && newRole != Role.ADMIN) {
            throw new BadRequestException("Admins cannot remove their own ADMIN role.");
        }

        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setRole(newRole);
        User saved = userRepository.save(user);

        return new AdminUserSummaryResponse(
                saved.getId(),
                saved.getName(),
                saved.getEmail(),
                saved.getPicture(),
                saved.getRole(),
                taskRepository.countByUserId(saved.getId()),
                saved.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public Page<AdminTaskResponse> listAllTasks(Pageable pageable) {
        return taskRepository.findAllWithUser(pageable).map(AdminTaskResponse::from);
    }

    @Transactional
    public void deleteAnyTask(UUID taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        taskRepository.delete(task);
    }
}
