import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { environment } from '../environments/environment';
import { PageResponse } from '../models/auth.model';
import { Priority, Todo, TodoDraft } from '../models/todo.model';

interface ApiTask {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function offsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatLocalDate(d);
}

function fromApiPriority(p: 'LOW' | 'MEDIUM' | 'HIGH'): Priority {
  if (p === 'HIGH') return 'High';
  if (p === 'LOW') return 'Low';
  return 'Medium';
}

function toApiPriority(p: Priority): 'LOW' | 'MEDIUM' | 'HIGH' {
  return p.toUpperCase() as 'LOW' | 'MEDIUM' | 'HIGH';
}

function mapApiTask(task: ApiTask): Todo {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    priority: fromApiPriority(task.priority),
    dueDate: task.dueDate ?? '',
    completed: task.completed,
    createdAt: task.createdAt,
  };
}

@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/tasks`;

  private readonly _todos = signal<Todo[]>([]);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  readonly todos = this._todos.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly todayIso = formatLocalDate(new Date());

  readonly totalCount = computed(() => this._todos().length);
  readonly completedCount = computed(() => this._todos().filter((t) => t.completed).length);
  readonly pendingCount = computed(() => this._todos().filter((t) => !t.completed).length);
  readonly overdueCount = computed(
    () => this._todos().filter((t) => !t.completed && Boolean(t.dueDate) && t.dueDate < this.todayIso).length,
  );
  readonly todayCount = computed(
    () => this._todos().filter((t) => !t.completed && t.dueDate === this.todayIso).length,
  );
  readonly upcomingCount = computed(
    () => this._todos().filter((t) => !t.completed && Boolean(t.dueDate) && t.dueDate > this.todayIso).length,
  );

  loadTodos(): void {
    this._loading.set(true);
    this._error.set(null);

    this.http
      .get<PageResponse<ApiTask>>(`${this.baseUrl}?size=200`, { withCredentials: true })
      .subscribe({
        next: (page) => {
          this._todos.set(page.content.map(mapApiTask));
          this._loading.set(false);
        },
        error: () => {
          this._error.set('Could not load tasks from the server.');
          this._loading.set(false);
        },
      });
  }

  addTodo(draft: TodoDraft): void {
    this._error.set(null);
    const body = {
      title: draft.title.trim(),
      description: draft.description?.trim() || null,
      priority: toApiPriority(draft.priority),
      dueDate: draft.dueDate || null,
    };

    this.http.post<ApiTask>(this.baseUrl, body, { withCredentials: true }).subscribe({
      next: (created) => this._todos.update((list) => [mapApiTask(created), ...list]),
      error: () => this._error.set('Failed to create task. Please try again.'),
    });
  }

  updateTodo(id: string, draft: TodoDraft): void {
    this._error.set(null);
    const existing = this._todos().find((t) => t.id === id);
    const body = {
      title: draft.title.trim(),
      description: draft.description?.trim() || null,
      priority: toApiPriority(draft.priority),
      dueDate: draft.dueDate || null,
      completed: existing?.completed ?? false,
    };

    this.http.put<ApiTask>(`${this.baseUrl}/${id}`, body, { withCredentials: true }).subscribe({
      next: (updated) =>
        this._todos.update((list) => list.map((t) => (t.id === id ? mapApiTask(updated) : t))),
      error: () => this._error.set('Failed to update task.'),
    });
  }

  deleteTodo(id: string): void {
    this._error.set(null);
    this.http.delete<void>(`${this.baseUrl}/${id}`, { withCredentials: true }).subscribe({
      next: () => this._todos.update((list) => list.filter((t) => t.id !== id)),
      error: () => this._error.set('Failed to delete task.'),
    });
  }

  toggleComplete(id: string): void {
    this._error.set(null);
    this.http
      .patch<ApiTask>(`${this.baseUrl}/${id}/complete`, {}, { withCredentials: true })
      .subscribe({
        next: (updated) =>
          this._todos.update((list) => list.map((t) => (t.id === id ? mapApiTask(updated) : t))),
        error: () => this._error.set('Failed to update task status.'),
      });
  }

  isOverdue(todo: Todo): boolean {
    return !todo.completed && Boolean(todo.dueDate) && todo.dueDate < this.todayIso;
  }

  formatDisplayDate(isoDate: string): string {
    if (!isoDate) return '';
    if (isoDate === this.todayIso) return 'Today';
    if (isoDate === offsetDate(1)) return 'Tomorrow';
    if (isoDate === offsetDate(-1)) return 'Yesterday';

    const [year, month, day] = isoDate.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: year !== new Date().getFullYear() ? 'numeric' : undefined,
    });
  }
}
