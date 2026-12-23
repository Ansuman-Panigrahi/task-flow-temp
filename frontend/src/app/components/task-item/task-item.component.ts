import { Component, inject, input, output } from '@angular/core';
import { Todo } from '../../models/todo.model';
import { TodoService } from '../../services/todo.service';

@Component({
  selector: 'app-task-item',
  standalone: true,
  template: `
    <div
      class="tf-task-row d-flex align-items-start gap-3"
      [class.completed]="todo().completed"
      [class.overdue]="isOverdue()"
    >
      <input
        type="checkbox"
        class="tf-check"
        [checked]="todo().completed"
        (change)="toggle.emit(todo().id)"
        [attr.aria-label]="'Mark ' + todo().title + (todo().completed ? ' active' : ' completed')"
      />

      <div class="flex-grow-1 min-w-0">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div class="min-w-0">
            <div class="tf-task-title" [class.done]="todo().completed">
              {{ todo().title }}
            </div>
            @if (todo().description) {
              <p class="tf-task-desc mb-0">{{ todo().description }}</p>
            }
          </div>

          <div class="tf-actions d-flex align-items-center gap-1 flex-shrink-0">
            <button
              type="button"
              class="btn btn-sm tf-icon-btn"
              (click)="edit.emit(todo())"
              [attr.aria-label]="'Edit ' + todo().title"
              title="Edit task"
            >
              <i class="bi bi-pencil"></i>
            </button>
            <button
              type="button"
              class="btn btn-sm tf-icon-btn delete"
              (click)="remove.emit(todo().id)"
              [attr.aria-label]="'Delete ' + todo().title"
              title="Delete task"
            >
              <i class="bi bi-trash3"></i>
            </button>
          </div>
        </div>

        <div class="d-flex flex-wrap align-items-center gap-2 mt-2">
          <span class="tf-priority" [class]="'tf-priority tf-priority-' + todo().priority.toLowerCase()">
            <span class="tf-priority-dot"></span>
            {{ todo().priority }}
          </span>

          @if (todo().dueDate) {
            <span class="tf-date-chip" [class.overdue]="isOverdue()">
              <i class="bi" [class]="isOverdue() ? 'bi-exclamation-circle' : 'bi-calendar3'"></i>
              <span>{{ displayDate() }}</span>
              @if (isOverdue()) {
                <span class="ms-1 fw-semibold">Overdue</span>
              }
            </span>
          }
        </div>
      </div>
    </div>
  `,
  styles: `
    .tf-task-row {
      padding: 0.95rem 1.15rem;
      border-bottom: 1px solid #efede8;
      background-color: var(--tf-surface);
      transition: background-color 0.14s ease;
    }

    .tf-task-row:last-child {
      border-bottom: 0;
    }

    .tf-task-row:hover {
      background-color: #fbfbfa;
    }

    .tf-task-row.overdue {
      box-shadow: inset 3px 0 0 #dc2626;
    }

    .tf-task-title {
      font-size: 0.94rem;
      font-weight: 500;
      color: var(--tf-text);
      line-height: 1.4;
      word-break: break-word;
    }

    .tf-task-title.done {
      text-decoration: line-through;
      color: var(--tf-text-muted);
    }

    .tf-task-desc {
      font-size: 0.82rem;
      color: var(--tf-text-secondary);
      line-height: 1.45;
      margin-top: 0.15rem;
      word-break: break-word;
    }

    .tf-task-row.completed .tf-task-desc {
      color: var(--tf-text-muted);
    }

    .tf-date-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.74rem;
      color: var(--tf-text-secondary);
      background-color: #f4f3ef;
      padding: 0.2rem 0.55rem;
      border-radius: 999px;
    }

    .tf-date-chip.overdue {
      color: var(--tf-high);
      background-color: var(--tf-high-soft);
    }

    .tf-actions {
      opacity: 0.25;
      transition: opacity 0.14s ease;
    }

    .tf-task-row:hover .tf-actions,
    .tf-task-row:focus-within .tf-actions {
      opacity: 1;
    }

    .tf-icon-btn {
      width: 30px;
      height: 30px;
      padding: 0;
      border-radius: 7px;
      color: var(--tf-text-secondary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 0;
      background: transparent;
      transition: background-color 0.14s ease, color 0.14s ease;
    }

    .tf-icon-btn:hover {
      background-color: #efede8;
      color: var(--tf-text);
    }

    .tf-icon-btn.delete:hover {
      background-color: var(--tf-high-soft);
      color: var(--tf-high);
    }

    @media (max-width: 767.98px) {
      .tf-task-row {
        padding: 0.85rem 0.9rem;
      }

      .tf-actions {
        opacity: 1;
      }
    }
  `,
})
export class TaskItemComponent {
  private readonly todoService = inject(TodoService);

  readonly todo = input.required<Todo>();

  readonly toggle = output<string>();
  readonly edit = output<Todo>();
  readonly remove = output<string>();

  isOverdue(): boolean {
    return this.todoService.isOverdue(this.todo());
  }

  displayDate(): string {
    return this.todoService.formatDisplayDate(this.todo().dueDate);
  }
}
