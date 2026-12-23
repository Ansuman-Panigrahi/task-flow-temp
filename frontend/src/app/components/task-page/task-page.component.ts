import { Component, computed, inject, input, signal } from '@angular/core';
import { NavView, StatusFilter, Todo, TodoDraft } from '../../models/todo.model';
import { TodoService } from '../../services/todo.service';
import { TaskFormComponent } from '../task-form/task-form.component';
import { TaskListComponent } from '../task-list/task-list.component';
import { TaskSummaryComponent } from '../task-summary/task-summary.component';

interface ViewMeta {
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptySubtitle: string;
}

const VIEW_META: Record<NavView, ViewMeta> = {
  all: {
    title: 'All Tasks',
    subtitle: 'Organize everything on your plate in one calm workspace.',
    emptyTitle: 'Your task list is empty',
    emptySubtitle: 'Capture your next task with a priority and due date to stay on track.',
  },
  today: {
    title: 'Today',
    subtitle: 'Focus on what matters most right now.',
    emptyTitle: 'Nothing left for today',
    emptySubtitle: 'Enjoy the breathing room, or plan a task for today.',
  },
  upcoming: {
    title: 'Upcoming',
    subtitle: 'Look ahead and keep future deadlines manageable.',
    emptyTitle: 'No upcoming tasks',
    emptySubtitle: 'Schedule tasks with future due dates to see them appear here.',
  },
  completed: {
    title: 'Completed',
    subtitle: 'A quiet record of what you have finished.',
    emptyTitle: 'No completed tasks yet',
    emptySubtitle: 'Check off a task to see your progress collect here.',
  },
};

@Component({
  selector: 'app-task-page',
  standalone: true,
  imports: [TaskSummaryComponent, TaskFormComponent, TaskListComponent],
  template: `
    <div class="tf-page mx-auto">
      <!-- Header -->
      <header class="d-flex flex-column flex-sm-row align-items-sm-start justify-content-between gap-3 mb-4">
        <div>
          <div class="tf-date-kicker mb-1">{{ formattedToday }}</div>
          <h1 class="tf-page-title mb-1">{{ meta().title }}</h1>
          <p class="tf-page-subtitle mb-0">{{ meta().subtitle }}</p>
        </div>
        <button
          type="button"
          class="btn btn-tf-primary d-inline-flex align-items-center justify-content-center gap-2 flex-shrink-0"
          (click)="openCreateForm()"
        >
          <i class="bi bi-plus-lg"></i>
          <span>Add Task</span>
        </button>
      </header>

      <!-- Summary bar -->
      <div class="mb-4">
        <app-task-summary
          [total]="todoService.totalCount()"
          [pending]="todoService.pendingCount()"
          [completed]="todoService.completedCount()"
          [overdue]="todoService.overdueCount()"
        />
      </div>

      <!-- Create / Edit Form -->
      @if (formOpen()) {
        <app-task-form
          [editingTodo]="editingTodo()"
          [defaultDueDate]="defaultDueDate()"
          (saved)="onSave($event)"
          (cancelled)="closeForm()"
        />
      }

      <!-- Filter toolbar -->
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        @if (activeView() !== 'completed') {
          <div class="tf-segmented" role="tablist" aria-label="Filter tasks by status">
            @for (filter of statusFilters; track filter.id) {
              <button
                type="button"
                role="tab"
                class="tf-seg-btn"
                [class.active]="statusFilter() === filter.id"
                [attr.aria-selected]="statusFilter() === filter.id"
                (click)="statusFilter.set(filter.id)"
              >
                {{ filter.label }}
              </button>
            }
          </div>
        } @else {
          <div class="small fw-medium text-secondary">Showing finished tasks</div>
        }

        <div class="small text-secondary">
          {{ filteredTodos().length }} {{ filteredTodos().length === 1 ? 'task' : 'tasks' }}
        </div>
      </div>

      <!-- Task List -->
      <app-task-list
        [todos]="filteredTodos()"
        [emptyTitle]="emptyState().title"
        [emptySubtitle]="emptyState().subtitle"
        [showAddAction]="activeView() !== 'completed'"
        (toggle)="todoService.toggleComplete($event)"
        (edit)="openEditForm($event)"
        (remove)="onDelete($event)"
        (addRequested)="openCreateForm()"
      />
    </div>
  `,
  styles: `
    .tf-page {
      max-width: 820px;
      padding: 2rem 1.75rem 3.5rem;
    }

    .tf-date-kicker {
      font-size: 0.78rem;
      font-weight: 500;
      color: var(--tf-text-muted);
    }

    .tf-page-title {
      font-size: 1.65rem;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--tf-text);
      line-height: 1.2;
    }

    .tf-page-subtitle {
      font-size: 0.9rem;
      color: var(--tf-text-secondary);
    }

    .tf-segmented {
      display: inline-flex;
      background-color: #eceae4;
      padding: 3px;
      border-radius: 9px;
      gap: 2px;
    }

    .tf-seg-btn {
      border: 0;
      background: transparent;
      color: var(--tf-text-secondary);
      font-size: 0.8rem;
      font-weight: 500;
      padding: 0.32rem 0.8rem;
      border-radius: 7px;
      transition: all 0.14s ease;
    }

    .tf-seg-btn:hover {
      color: var(--tf-text);
    }

    .tf-seg-btn.active {
      background-color: var(--tf-surface);
      color: var(--tf-text);
      font-weight: 600;
      box-shadow: 0 1px 2px rgba(16, 24, 40, 0.08);
    }

    @media (max-width: 767.98px) {
      .tf-page {
        padding: 1.25rem 1rem 2.5rem;
      }

      .tf-page-title {
        font-size: 1.4rem;
      }
    }
  `,
})
export class TaskPageComponent {
  readonly todoService = inject(TodoService);

  readonly activeView = input.required<NavView>();

  readonly statusFilter = signal<StatusFilter>('all');
  readonly formOpen = signal<boolean>(false);
  readonly editingTodo = signal<Todo | null>(null);

  readonly statusFilters: { id: StatusFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'active', label: 'Active' },
    { id: 'completed', label: 'Completed' },
  ];

  readonly formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  readonly meta = computed(() => VIEW_META[this.activeView()]);

  readonly defaultDueDate = computed(() => {
    if (this.activeView() === 'upcoming') {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const y = tomorrow.getFullYear();
      const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const d = String(tomorrow.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    return this.todoService.todayIso;
  });

  private readonly viewTodos = computed(() => {
    const view = this.activeView();
    const today = this.todoService.todayIso;
    const todos = this.todoService.todos();

    switch (view) {
      case 'today':
        return todos.filter((t) => t.dueDate === today);
      case 'upcoming':
        return todos.filter((t) => t.dueDate > today);
      case 'completed':
        return todos.filter((t) => t.completed);
      case 'all':
      default:
        return todos;
    }
  });

  readonly filteredTodos = computed(() => {
    const list = this.viewTodos();
    if (this.activeView() === 'completed') {
      return list;
    }

    const filter = this.statusFilter();
    const filtered =
      filter === 'active'
        ? list.filter((t) => !t.completed)
        : filter === 'completed'
          ? list.filter((t) => t.completed)
          : list;

    return [...filtered].sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31');
    });
  });

  readonly emptyState = computed(() => {
    if (this.activeView() !== 'completed' && this.statusFilter() !== 'all') {
      return {
        title: `No ${this.statusFilter()} tasks here`,
        subtitle: 'Try switching the filter or add a new task to this view.',
      };
    }
    return {
      title: this.meta().emptyTitle,
      subtitle: this.meta().emptySubtitle,
    };
  });

  openCreateForm(): void {
    this.editingTodo.set(null);
    this.formOpen.set(true);
  }

  openEditForm(todo: Todo): void {
    this.editingTodo.set(todo);
    this.formOpen.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editingTodo.set(null);
  }

  onSave(draft: TodoDraft): void {
    const editing = this.editingTodo();
    if (editing) {
      this.todoService.updateTodo(editing.id, draft);
    } else {
      this.todoService.addTodo(draft);
    }
    this.closeForm();
  }

  onDelete(id: string): void {
    if (this.editingTodo()?.id === id) {
      this.closeForm();
    }
    this.todoService.deleteTodo(id);
  }
}
