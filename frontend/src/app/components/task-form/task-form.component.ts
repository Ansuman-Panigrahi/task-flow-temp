import { Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Priority, Todo, TodoDraft } from '../../models/todo.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form
      class="tf-card p-3 p-md-4 mb-4 tf-form-card"
      [formGroup]="form"
      (ngSubmit)="onSubmit()"
      novalidate
      aria-label="Task form"
    >
      <div class="d-flex align-items-center justify-content-between mb-3">
        <h2 class="h6 fw-semibold mb-0 text-dark">
          {{ editingTodo() ? 'Edit Task' : 'New Task' }}
        </h2>
        <button
          type="button"
          class="btn btn-sm btn-link text-secondary p-0 text-decoration-none"
          (click)="cancelled.emit()"
          aria-label="Close task form"
        >
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <div class="mb-3">
        <label for="taskTitle" class="form-label tf-label">
          Task title <span class="text-danger">*</span>
        </label>
        <input
          id="taskTitle"
          type="text"
          class="form-control tf-input"
          [class.is-invalid]="titleControl.invalid && (titleControl.touched || submitted)"
          formControlName="title"
          placeholder="What needs to get done?"
          autocomplete="off"
        />
        @if (titleControl.invalid && (titleControl.touched || submitted)) {
          <div class="invalid-feedback">Please enter a task title.</div>
        }
      </div>

      <div class="mb-3">
        <label for="taskDescription" class="form-label tf-label">Description</label>
        <textarea
          id="taskDescription"
          rows="2"
          class="form-control tf-input"
          formControlName="description"
          placeholder="Add notes or details (optional)"
        ></textarea>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-12 col-sm-6">
          <label for="taskPriority" class="form-label tf-label">Priority</label>
          <select id="taskPriority" class="form-select tf-input" formControlName="priority">
            @for (p of priorities; track p) {
              <option [value]="p">{{ p }}</option>
            }
          </select>
        </div>
        <div class="col-12 col-sm-6">
          <label for="taskDueDate" class="form-label tf-label">Due date</label>
          <input
            id="taskDueDate"
            type="date"
            class="form-control tf-input"
            formControlName="dueDate"
          />
        </div>
      </div>

      <div class="d-flex justify-content-end gap-2 pt-1">
        <button type="button" class="btn btn-tf-ghost" (click)="cancelled.emit()">Cancel</button>
        <button type="submit" class="btn btn-tf-primary d-inline-flex align-items-center gap-1">
          <i class="bi" [class]="editingTodo() ? 'bi-check-lg' : 'bi-plus-lg'"></i>
          <span>{{ editingTodo() ? 'Save Changes' : 'Add Task' }}</span>
        </button>
      </div>
    </form>
  `,
  styles: `
    .tf-form-card {
      border-color: #dcd9d0;
      box-shadow: var(--tf-shadow-md);
      animation: tfSlideIn 0.16s ease-out;
    }

    .tf-label {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--tf-text-secondary);
      margin-bottom: 0.3rem;
    }

    @keyframes tfSlideIn {
      from {
        opacity: 0;
        transform: translateY(-6px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `,
})
export class TaskFormComponent {
  private readonly fb = inject(FormBuilder);

  readonly editingTodo = input<Todo | null>(null);
  readonly defaultDueDate = input.required<string>();

  readonly saved = output<TodoDraft>();
  readonly cancelled = output<void>();

  readonly priorities: Priority[] = ['Low', 'Medium', 'High'];
  submitted = false;

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.pattern(/\S+/)]],
    description: [''],
    priority: ['Medium' as Priority, Validators.required],
    dueDate: [''],
  });

  get titleControl() {
    return this.form.controls.title;
  }

  constructor() {
    effect(() => {
      const todo = this.editingTodo();
      const defaultDate = this.defaultDueDate();
      this.submitted = false;

      if (todo) {
        this.form.reset({
          title: todo.title,
          description: todo.description ?? '',
          priority: todo.priority,
          dueDate: todo.dueDate,
        });
      } else {
        this.form.reset({
          title: '',
          description: '',
          priority: 'Medium',
          dueDate: defaultDate,
        });
      }
    });
  }

  onSubmit(): void {
    this.submitted = true;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.saved.emit({
      title: value.title.trim(),
      description: value.description.trim() || undefined,
      priority: value.priority,
      dueDate: value.dueDate || this.defaultDueDate(),
    });
  }
}
