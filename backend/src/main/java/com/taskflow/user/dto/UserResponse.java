package com.taskflow.user.dto;

import com.taskflow.user.entity.AuthProvider;
import com.taskflow.user.entity.Role;
import com.taskflow.user.entity.User;

import java.time.Instant;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String name,
        String email,
        String picture,
        AuthProvider provider,
        Role role,
        Instant createdAt
) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPicture(),
                user.getProvider(),
                user.getRole(),
                user.getCreatedAt()
        );
    }
}
