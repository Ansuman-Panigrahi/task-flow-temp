package com.taskflow.admin.dto;

public record AdminOverviewResponse(
        long totalUsers,
        long adminCount,
        long totalTasks,
        long completedTasks,
        long pendingTasks,
        long overdueTasks
) {
}
