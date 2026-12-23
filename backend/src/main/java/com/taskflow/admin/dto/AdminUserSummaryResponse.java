package com.taskflow.admin.dto;

import com.taskflow.user.entity.Role;

import java.time.Instant;
import java.util.UUID;

public record AdminUserSummaryResponse(
        UUID id,
        String name,
        String email,
        String picture,
        Role role,
        long taskCount,
        Instant createdAt
) {
}
