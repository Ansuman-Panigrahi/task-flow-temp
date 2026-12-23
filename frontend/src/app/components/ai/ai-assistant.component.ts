import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AiService, AskAiResponse, GeneratedTaskSuggestion } from '../../services/ai.service';
import { Priority } from '../../models/todo.model';
import { TodoService } from '../../services/todo.service';

@Component({
  selector: 'app-ai-assistant',
  standalone: true,
  imports: [FormsModule],
  template: `
    <!-- Floating toggle button -->
    <button
      type="button"
      class="tf-ai-fab d-inline-flex align-items-center gap-2"
      (click)="open.set(!open())"
      [attr.aria-expanded]="open()"
      aria-label="Toggle AI Assistant"
    >
      <i class="bi" [class]="open() ? 'bi-x-lg' : 'bi-stars'"></i>
      <span class="d-none d-sm-inline">{{ open() ? 'Close AI' : 'TaskFlow AI' }}</span>
    </button>

    @if (open()) {
      <section class="tf-ai-panel tf-card d-flex flex-column" aria-label="TaskFlow AI Assistant">
        <div class="tf-ai-header d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
          <div class="d-flex align-items-center gap-2">
            <span class="tf-ai-badge d-inline-flex align-items-center justify-content-center">
              <i class="bi bi-stars"></i>
            </span>
            <div>
              <div class="fw-semibold small lh-sm">TaskFlow AI</div>
              <div class="text-muted" style="font-size: 0.7rem;">Uses your live tasks as context</div>
            </div>
          </div>
          <button
            type="button"
            class="btn btn-sm btn-link text-secondary p-1"
            (click)="open.set(false)"
            aria-label="Close AI panel"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- Tabs -->
        <div class="px-3 pt-2">
          <div class="tf-ai-tabs d-grid" style="grid-template-columns: 1fr 1fr;">
            <button
              type="button"
              class="tf-ai-tab"
              [class.active]="mode() === 'ask'"
              (click)="mode.set('ask'); error.set(null)"
            >
              Ask my tasks
            </button>
            <button
              type="button"
              class="tf-ai-tab"
              [class.active]="mode() === 'generate'"
              (click)="mode.set('generate'); error.set(null)"
            >
              Generate tasks
            </button>
          </div>
        </div>

        <!-- Body -->
        <div class="tf-ai-body flex-grow-1 overflow-auto p-3">
          @if (error()) {
            <div class="alert alert-danger py-2 px-3 small mb-3">{{ error() }}</div>
          }

          @if (mode() === 'ask') {
            <div class="d-flex flex-wrap gap-1 mb-3">
              @for (q of quickQuestions; track q) {
                <button type="button" class="tf-quick-chip" (click)="question = q; onAsk()">
                  {{ q }}
                </button>
              }
            </div>

            @if (loading()) {
              <div class="text-secondary small d-flex align-items-center gap-2 py-2">
                <span class="spinner-border spinner-border-sm"></span>
                <span>Thinking about your tasks...</span>
              </div>
            } @else if (askResult(); as res) {
              <div class="tf-ai-answer small">{{ res.answer }}</div>

              @if (res.referencedTasks.length > 0) {
                <div class="mt-3">
                  <div class="text-muted fw-semibold mb-1" style="font-size: 0.7rem;">REFERENCED TASKS</div>
                  <div class="d-flex flex-wrap gap-1">
                    @for (ref of res.referencedTasks; track ref.id) {
                      <span class="tf-ref-chip">{{ ref.title }}</span>
                    }
                  </div>
                </div>
              }
            } @else {
              <p class="text-muted small mb-0">
                Ask about overdue items, priorities, or how to plan your day.
              </p>
            }
          } @else {
            @if (loading()) {
              <div class="text-secondary small d-flex align-items-center gap-2 py-2">
                <span class="spinner-border spinner-border-sm"></span>
                <span>Generating task ideas...</span>
              </div>
            } @else if (suggestions().length > 0) {
              <div class="d-flex flex-column gap-2">
                @for (item of suggestions(); track item.title) {
                  <div class="tf-suggestion p-2">
                    <div class="d-flex align-items-start justify-content-between gap-2">
                      <div class="min-w-0">
                        <div class="small fw-semibold">{{ item.title }}</div>
                        @if (item.description) {
                          <div class="text-secondary" style="font-size: 0.75rem;">{{ item.description }}</div>
                        }
                        <div class="d-flex align-items-center gap-2 mt-1">
                          <span
                            class="tf-priority"
                            [class]="'tf-priority tf-priority-' + item.priority.toLowerCase()"
                          >
                            <span class="tf-priority-dot"></span>
                            {{ item.priority }}
                          </span>
                          @if (item.dueDate) {
                            <span class="text-muted" style="font-size: 0.7rem;">{{ item.dueDate }}</span>
                          }
                        </div>
                      </div>
                      <button
                        type="button"
                        class="btn btn-sm btn-tf-primary py-1 px-2 flex-shrink-0"
                        (click)="addSuggestion(item)"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                }
              </div>
            } @else {
              <p class="text-muted small mb-0">
                Describe a goal (e.g. "Prepare for my Spring Boot interview tomorrow") to generate actionable tasks.
              </p>
            }
          }
        </div>

        <!-- Input footer -->
        <form
          class="p-2 px-3 border-top bg-white d-flex gap-2"
          (ngSubmit)="mode() === 'ask' ? onAsk() : onGenerate()"
        >
          <input
            type="text"
            class="form-control form-control-sm tf-input"
            [(ngModel)]="currentInput"
            name="aiInput"
            [placeholder]="mode() === 'ask' ? 'Ask about your tasks...' : 'Describe a goal to break down...'"
            [disabled]="loading()"
          />
          <button
            type="submit"
            class="btn btn-sm btn-tf-primary px-3"
            [disabled]="loading() || !currentInput.trim()"
          >
            <i class="bi bi-send"></i>
          </button>
        </form>
      </section>
    }
  `,
  styles: `
    .tf-ai-fab {
      position: fixed;
      right: 1.5rem;
      bottom: 1.5rem;
      z-index: 1050;
      border: 0;
      background-color: var(--tf-accent);
      color: #fff;
      font-size: 0.85rem;
      font-weight: 600;
      padding: 0.65rem 1.05rem;
      border-radius: 999px;
      box-shadow: 0 6px 18px rgba(79, 70, 229, 0.32);
      transition: background-color 0.15s ease, transform 0.12s ease;
    }

    .tf-ai-fab:hover {
      background-color: var(--tf-accent-hover);
      transform: translateY(-1px);
    }

    .tf-ai-panel {
      position: fixed;
      right: 1.5rem;
      bottom: 4.75rem;
      width: 370px;
      max-width: calc(100vw - 2rem);
      height: 460px;
      max-height: calc(100vh - 6.5rem);
      z-index: 1050;
      overflow: hidden;
      border-radius: 14px;
      box-shadow: 0 12px 32px rgba(16, 24, 40, 0.14);
    }

    .tf-ai-badge {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      background-color: var(--tf-accent-soft);
      color: var(--tf-accent);
      font-size: 0.9rem;
    }

    .tf-ai-tabs {
      background-color: #eceae4;
      padding: 3px;
      border-radius: 8px;
      gap: 2px;
    }

    .tf-ai-tab {
      border: 0;
      background: transparent;
      color: var(--tf-text-secondary);
      font-size: 0.78rem;
      font-weight: 500;
      padding: 0.3rem 0.5rem;
      border-radius: 6px;
    }

    .tf-ai-tab.active {
      background-color: #fff;
      color: var(--tf-text);
      font-weight: 600;
      box-shadow: 0 1px 2px rgba(16, 24, 40, 0.08);
    }

    .tf-quick-chip {
      border: 1px solid var(--tf-border);
      background-color: #fafaf9;
      color: var(--tf-text-secondary);
      font-size: 0.72rem;
      padding: 0.22rem 0.55rem;
      border-radius: 999px;
      transition: all 0.12s ease;
    }

    .tf-quick-chip:hover {
      border-color: var(--tf-accent);
      color: var(--tf-accent);
      background-color: var(--tf-accent-soft);
    }

    .tf-ai-answer {
      white-space: pre-wrap;
      line-height: 1.5;
      color: var(--tf-text);
      background-color: #fafaf9;
      border: 1px solid var(--tf-border);
      border-radius: 10px;
      padding: 0.75rem 0.85rem;
    }

    .tf-ref-chip {
      font-size: 0.7rem;
      background-color: var(--tf-accent-soft);
      color: var(--tf-accent);
      padding: 0.18rem 0.5rem;
      border-radius: 999px;
      font-weight: 500;
    }

    .tf-suggestion {
      border: 1px solid var(--tf-border);
      border-radius: 10px;
      background-color: #fafaf9;
    }
  `,
})
export class AiAssistantComponent {
  private readonly aiService = inject(AiService);
  private readonly todoService = inject(TodoService);

  readonly open = signal(false);
  readonly mode = signal<'ask' | 'generate'>('ask');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly askResult = signal<AskAiResponse | null>(null);
  readonly suggestions = signal<GeneratedTaskSuggestion[]>([]);

  question = '';
  prompt = '';

  readonly quickQuestions = [
    'What should I focus on first?',
    'Any overdue tasks?',
    'Summarize my week',
  ];

  get currentInput(): string {
    return this.mode() === 'ask' ? this.question : this.prompt;
  }

  set currentInput(value: string) {
    if (this.mode() === 'ask') {
      this.question = value;
    } else {
      this.prompt = value;
    }
  }

  onAsk(): void {
    const q = this.question.trim();
    if (!q) return;

    this.loading.set(true);
    this.error.set(null);
    this.aiService.ask(q).subscribe({
      next: (res) => {
        this.askResult.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'AI request failed. Check OPENROUTER_API_KEY.');
        this.loading.set(false);
      },
    });
  }

  onGenerate(): void {
    const p = this.prompt.trim();
    if (!p) return;

    this.loading.set(true);
    this.error.set(null);
    this.aiService.generateTasks(p).subscribe({
      next: (items) => {
        this.suggestions.set(items);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'Could not generate tasks. Check OPENROUTER_API_KEY.');
        this.loading.set(false);
      },
    });
  }

  addSuggestion(item: GeneratedTaskSuggestion): void {
    const priorityMap: Record<'LOW' | 'MEDIUM' | 'HIGH', Priority> = {
      LOW: 'Low',
      MEDIUM: 'Medium',
      HIGH: 'High',
    };

    this.todoService.addTodo({
      title: item.title,
      description: item.description,
      priority: priorityMap[item.priority] ?? 'Medium',
      dueDate: item.dueDate || this.todoService.todayIso,
    });

    this.suggestions.update((list) => list.filter((s) => s !== item));
  }
}
