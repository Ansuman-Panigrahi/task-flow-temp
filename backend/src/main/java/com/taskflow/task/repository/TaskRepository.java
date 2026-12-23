package com.taskflow.task.repository;

import com.taskflow.task.entity.Priority;
import com.taskflow.task.entity.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

public interface TaskRepository extends JpaRepository<Task, UUID> {

    Optional<Task> findByIdAndUserId(UUID id, UUID userId);

    @Query("""
            SELECT t FROM Task t
            WHERE t.user.id = :userId
              AND (:completed IS NULL OR t.completed = :completed)
              AND (:priority IS NULL OR t.priority = :priority)
              AND (:dueDate IS NULL OR t.dueDate = :dueDate)
            """)
    Page<Task> findFilteredByUser(
            @Param("userId") UUID userId,
            @Param("completed") Boolean completed,
            @Param("priority") Priority priority,
            @Param("dueDate") LocalDate dueDate,
            Pageable pageable
    );

    @Query(value = "SELECT t FROM Task t JOIN FETCH t.user",
           countQuery = "SELECT COUNT(t) FROM Task t")
    Page<Task> findAllWithUser(Pageable pageable);

    long countByUserId(UUID userId);

    long countByCompleted(boolean completed);

    long countByCompletedFalseAndDueDateBefore(LocalDate date);
}
