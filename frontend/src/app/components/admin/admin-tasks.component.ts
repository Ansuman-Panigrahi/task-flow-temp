import { Component, OnInit, inject, signal } from '@angular/core';
import { AdminTask } from '../../models/auth.model';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-admin-tasks',
  standalone: true,
  template: `
    <div class="tf-admin-page mx-auto">
      <header class="mb-4">
        <div class="small fw-semibold text-uppercase mb-1" style="color: var(--tf-accent); letter-spacing: 0.05em;">
          Admin Console
        </div>
        <h1 class="h3 fw-bold mb-1" style="letter-spacing: -0.02em;">All User Tasks</h1>
        <p class="text-secondary small mb-0">Inspect or remove tasks across all workspaces.</p>
      </header>

      @if (error()) {
        <div class="alert alert-danger small">{{ error() }}</div>
      }

      <div class="tf-card overflow-hidden">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr class="small text-secondary">
                <th class="ps-3">Task</th>
                <th>Owner</th>
                <th>Priority</th>
                <th>Due</th>
                <th>Status</th>
                <th class="text-end pe-3">Action</th>
              </tr>
            </thead>
            <tbody>
              @for (task of tasks(); track task.id) {
                <tr>
                  <td class="ps-3">
                    <div class="fw-medium">{{ task.title }}</div>
                    @if (task.description) {
                      <div class="small text-secondary text-truncate" style="max-width: 260px;">
                        {{ task.description }}
                      </div>
                    }
                  </td>
                  <td class="small">
                    <div>{{ task.ownerName }}</div>
                    <div class="text-muted">{{ task.ownerEmail }}</div>
                  </td>
                  <td>
                    <span class="tf-priority" [class]="'tf-priority tf-priority-' + task.priority.toLowerCase()">
                      <span class="tf-priority-dot"></span>
                      {{ task.priority }}
                    </span>
                  </td>
                  <td class="small text-secondary">{{ task.dueDate || '—' }}</td>
                  <td>
                    <span class="badge" [class]="task.completed ? 'text-bg-success' : 'text-bg-light border text-secondary'">
                      {{ task.completed ? 'Completed' : 'Pending' }}
                    </span>
                  </td>
                  <td class="text-end pe-3">
                    <button
                      type="button"
                      class="btn btn-sm btn-outline-danger py-1 px-2"
                      (click)="deleteTask(task.id)"
                      aria-label="Delete task"
                    >
                      <i class="bi bi-trash3"></i>
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="text-center text-secondary small py-4">No tasks found.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: `
    .tf-admin-page {
      max-width: 960px;
      padding: 2rem 1.75rem 3.5rem;
    }

    @media (max-width: 767.98px) {
      .tf-admin-page {
        padding: 1.25rem 1rem 2.5rem;
      }
    }
  `,
})
export class AdminTasksComponent implements OnInit {
  private readonly adminService = inject(AdminService);

  readonly tasks = signal<AdminTask[]>([]);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.adminService.listAllTasks().subscribe({
      next: (page) => this.tasks.set(page.content),
      error: () => this.error.set('Could not load tasks.'),
    });
  }

  deleteTask(id: string): void {
    this.adminService.deleteTask(id).subscribe({
      next: () => this.tasks.update((list) => list.filter((t) => t.id !== id)),
      error: () => this.error.set('Failed to delete task.'),
    });
  }
}
