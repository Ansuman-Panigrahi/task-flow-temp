package com.taskflow.admin.service;

import com.taskflow.common.exception.BadRequestException;
import com.taskflow.task.repository.TaskRepository;
import com.taskflow.user.entity.Role;
import com.taskflow.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertThrows;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private AdminService adminService;

    @Test
    void updateUserRole_shouldPreventAdminSelfDemotion() {
        UUID adminId = UUID.randomUUID();
        assertThrows(
                BadRequestException.class,
                () -> adminService.updateUserRole(adminId, adminId, Role.USER)
        );
    }
}
