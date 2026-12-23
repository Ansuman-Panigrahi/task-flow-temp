import { Injectable, computed, signal } from '@angular/core';
import { Todo, TodoDraft } from '../models/todo.model';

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

const INITIAL_TODOS: Todo[] = [
  {
    id: '1',
    title: 'Finalize Q1 personal budget review',
    description: 'Check recurring subscriptions and transfer monthly savings.',
    priority: 'High',
    dueDate: offsetDate(-2),
    completed: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
  },
  {
    id: '2',
    title: 'Review product roadmap notes',
    description: 'Highlight top three priorities before the weekly planning call.',
    priority: 'High',
    dueDate: offsetDate(0),
    completed: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: '3',
    title: 'Pick up groceries for the week',
    description: 'Fresh vegetables, oats, Greek yogurt, coffee beans, and olive oil.',
    priority: 'Medium',
    dueDate: offsetDate(0),
    completed: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
  },
  {
    id: '4',
    title: 'Book dental checkup appointment',
    description: 'Call the clinic before 5 PM to grab a morning slot.',
    priority: 'Low',
    dueDate: offsetDate(2),
    completed: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString(),
  },
  {
    id: '5',
    title: 'Prepare slides for Friday demo',
    description: 'Add screenshots of the new TaskFlow UI and keep it under 8 slides.',
    priority: 'High',
    dueDate: offsetDate(3),
    completed: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
  },
  {
    id: '6',
    title: 'Water balcony plants',
    description: 'Check soil moisture for the monstera and basil.',
    priority: 'Low',
    dueDate: offsetDate(1),
    completed: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: '7',
    title: 'Backup laptop photos to cloud drive',
    description: 'Organize December folder and verify sync finished.',
    priority: 'Medium',
    dueDate: offsetDate(-1),
    completed: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
  {
    id: '8',
    title: 'Send thank-you note to Mentor',
    priority: 'Low',
    dueDate: offsetDate(0),
    completed: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
  },
];

/**
 * In-memory task store structured so methods can later be swapped
 * for Angular HttpClient calls against the Spring Boot backend.
 */
@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly _todos = signal<Todo[]>(INITIAL_TODOS);

  readonly todos = this._todos.asReadonly();
  readonly todayIso = formatLocalDate(new Date());

  readonly totalCount = computed(() => this._todos().length);
  readonly completedCount = computed(() => this._todos().filter((t) => t.completed).length);
  readonly pendingCount = computed(() => this._todos().filter((t) => !t.completed).length);
  readonly overdueCount = computed(
    () => this._todos().filter((t) => !t.completed && t.dueDate < this.todayIso).length,
  );

  readonly todayCount = computed(
    () => this._todos().filter((t) => !t.completed && t.dueDate === this.todayIso).length,
  );

  readonly upcomingCount = computed(
    () => this._todos().filter((t) => !t.completed && t.dueDate > this.todayIso).length,
  );

  addTodo(draft: TodoDraft): void {
    const newTodo: Todo = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title: draft.title.trim(),
      description: draft.description?.trim() || undefined,
      priority: draft.priority,
      dueDate: draft.dueDate,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    this._todos.update((list) => [newTodo, ...list]);
  }

  updateTodo(id: string, draft: TodoDraft): void {
    this._todos.update((list) =>
      list.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              title: draft.title.trim(),
              description: draft.description?.trim() || undefined,
              priority: draft.priority,
              dueDate: draft.dueDate,
            }
          : todo,
      ),
    );
  }

  deleteTodo(id: string): void {
    this._todos.update((list) => list.filter((todo) => todo.id !== id));
  }

  toggleComplete(id: string): void {
    this._todos.update((list) =>
      list.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)),
    );
  }

  isOverdue(todo: Todo): boolean {
    return !todo.completed && Boolean(todo.dueDate) && todo.dueDate < this.todayIso;
  }

  formatDisplayDate(isoDate: string): string {
    if (!isoDate) return '';
    if (isoDate === this.todayIso) return 'Today';

    const tomorrow = offsetDate(1);
    if (isoDate === tomorrow) return 'Tomorrow';

    const yesterday = offsetDate(-1);
    if (isoDate === yesterday) return 'Yesterday';

    const [year, month, day] = isoDate.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: year !== new Date().getFullYear() ? 'numeric' : undefined,
    });
  }
}
