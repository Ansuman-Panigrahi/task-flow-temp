import { Component, input, output } from '@angular/core';
import { Todo } from '../../models/todo.model';
import { TaskItemComponent } from '../task-item/task-item.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [TaskItemComponent],
  template: `
    @if (todos().length > 0) {
      <div class="tf-card overflow-hidden">
        @for (todo of todos(); track todo.id) {
          <app-task-item
            [todo]="todo"
            (toggle)="toggle.emit($event)"
            (edit)="edit.emit($event)"
            (remove)="remove.emit($event)"
          />
        }
      </div>
    } @else {
      <div class="tf-card tf-empty text-center">
        <div class="tf-empty-icon mx-auto mb-3 d-flex align-items-center justify-content-center">
          <i class="bi bi-check2-circle"></i>
        </div>
        <h3 class="h6 fw-semibold mb-1 text-dark">{{ emptyTitle() }}</h3>
        <p class="text-secondary small mb-3 mx-auto" style="max-width: 320px;">
          {{ emptySubtitle() }}
        </p>
        @if (showAddAction()) {
          <button
            type="button"
            class="btn btn-tf-primary d-inline-flex align-items-center gap-1"
            (click)="addRequested.emit()"
          >
            <i class="bi bi-plus-lg"></i>
            <span>Add Task</span>
          </button>
        }
      </div>
    }
  `,
  styles: `
    .tf-empty {
      padding: 3.25rem 1.5rem;
    }

    .tf-empty-icon {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      background-color: var(--tf-accent-soft);
      color: var(--tf-accent);
      font-size: 1.5rem;
    }
  `,
})
export class TaskListComponent {
  readonly todos = input.required<Todo[]>();
  readonly emptyTitle = input<string>('All clear');
  readonly emptySubtitle = input<string>('There are no tasks in this view yet. Add one to get started.');
  readonly showAddAction = input<boolean>(true);

  readonly toggle = output<string>();
  readonly edit = output<Todo>();
  readonly remove = output<string>();
  readonly addRequested = output<void>();
}
