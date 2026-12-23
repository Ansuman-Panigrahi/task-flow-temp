package com.taskflow.admin.controller;

import com.taskflow.admin.dto.AdminOverviewResponse;
import com.taskflow.admin.dto.AdminTaskResponse;
import com.taskflow.admin.dto.AdminUserSummaryResponse;
import com.taskflow.admin.dto.UpdateUserRoleRequest;
import com.taskflow.admin.service.AdminService;
import com.taskflow.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "RBAC-protected administration endpoints (ADMIN role only)")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/overview")
    @Operation(summary = "Get system-wide user and task statistics")
    public ResponseEntity<AdminOverviewResponse> overview() {
        return ResponseEntity.ok(adminService.getOverview());
    }

    @GetMapping("/users")
    @Operation(summary = "List all users with their roles and task counts")
    public ResponseEntity<List<AdminUserSummaryResponse>> listUsers() {
        return ResponseEntity.ok(adminService.listUsers());
    }

    @PatchMapping("/users/{id}/role")
    @Operation(summary = "Update a user's RBAC role (USER or ADMIN)")
    public ResponseEntity<AdminUserSummaryResponse> updateRole(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateUserRoleRequest request
    ) {
        return ResponseEntity.ok(adminService.updateUserRole(principal.getId(), id, request.role()));
    }

    @GetMapping("/tasks")
    @Operation(summary = "List tasks across all users")
    public ResponseEntity<Page<AdminTaskResponse>> listAllTasks(
            @PageableDefault(size = 50, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(adminService.listAllTasks(pageable));
    }

    @DeleteMapping("/tasks/{id}")
    @Operation(summary = "Delete any task by ID")
    public ResponseEntity<Void> deleteTask(@PathVariable UUID id) {
        adminService.deleteAnyTask(id);
        return ResponseEntity.noContent().build();
    }
}
