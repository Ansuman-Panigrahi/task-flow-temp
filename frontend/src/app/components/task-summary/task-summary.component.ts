import { Component, input } from '@angular/core';

@Component({
  selector: 'app-task-summary',
  standalone: true,
  template: `
    <div class="tf-summary d-flex flex-wrap align-items-center gap-2 gap-sm-3" role="status" aria-label="Task summary">
      <div class="tf-stat">
        <span class="tf-stat-value">{{ total() }}</span>
        <span class="tf-stat-label">Total</span>
      </div>
      <span class="tf-divider" aria-hidden="true"></span>
      <div class="tf-stat">
        <span class="tf-stat-value text-accent">{{ pending() }}</span>
        <span class="tf-stat-label">Pending</span>
      </div>
      <span class="tf-divider" aria-hidden="true"></span>
      <div class="tf-stat">
        <span class="tf-stat-value text-success">{{ completed() }}</span>
        <span class="tf-stat-label">Completed</span>
      </div>
      @if (overdue() > 0) {
        <span class="tf-divider" aria-hidden="true"></span>
        <div class="tf-stat">
          <span class="tf-stat-value text-danger">{{ overdue() }}</span>
          <span class="tf-stat-label">Overdue</span>
        </div>
      }
    </div>
  `,
  styles: `
    .tf-summary {
      background-color: var(--tf-surface);
      border: 1px solid var(--tf-border);
      border-radius: 10px;
      padding: 0.55rem 0.95rem;
      box-shadow: var(--tf-shadow-sm);
    }

    .tf-stat {
      display: inline-flex;
      align-items: baseline;
      gap: 0.4rem;
    }

    .tf-stat-value {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--tf-text);
      line-height: 1;
    }

    .tf-stat-label {
      font-size: 0.8rem;
      color: var(--tf-text-secondary);
    }

    .text-accent {
      color: var(--tf-accent);
    }

    .tf-divider {
      width: 1px;
      height: 14px;
      background-color: var(--tf-border);
    }
  `,
})
export class TaskSummaryComponent {
  readonly total = input.required<number>();
  readonly pending = input.required<number>();
  readonly completed = input.required<number>();
  readonly overdue = input<number>(0);
}
