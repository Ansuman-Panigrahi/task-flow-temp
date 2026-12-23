import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TodoService } from '../../services/todo.service';
import { AiAssistantComponent } from '../ai/ai-assistant.component';
import { NavItem, SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-user-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, SidebarComponent, AiAssistantComponent],
  template: `
    <div class="tf-shell">
      <app-sidebar
        [items]="navItems()"
        sectionLabel="Workspace"
        secondaryLabel="Administration"
        [secondaryLink]="adminLink()"
        [user]="authService.user()"
        [mobileOpen]="mobileMenuOpen()"
        (closeMobile)="mobileMenuOpen.set(false)"
        (logout)="authService.logout()"
      />

      <main class="flex-grow-1 min-w-0">
        @if (authService.isAdmin()) {
          <div class="tf-admin-banner d-flex flex-wrap align-items-center justify-content-between gap-2 px-3 px-sm-4 py-2">
            <div class="d-flex align-items-center gap-2 small">
              <i class="bi bi-shield-check"></i>
              <span>You are viewing your personal tasks as an <strong>Admin</strong>.</span>
            </div>
            <a routerLink="/admin/overview" class="btn btn-sm tf-admin-return-btn d-inline-flex align-items-center gap-1">
              <i class="bi bi-arrow-left"></i>
              <span>Back to Admin Console</span>
            </a>
          </div>
        }

        <div class="tf-mobile-bar d-md-none d-flex align-items-center justify-content-between px-3 py-2">
          <button
            type="button"
            class="btn btn-sm tf-menu-btn"
            (click)="mobileMenuOpen.set(true)"
            aria-label="Open navigation menu"
          >
            <i class="bi bi-list fs-5"></i>
          </button>
          <div class="d-flex align-items-center gap-2">
            <span class="tf-mobile-logo d-inline-flex align-items-center justify-content-center">
              <i class="bi bi-check2-square"></i>
            </span>
            <span class="fw-bold" style="letter-spacing: -0.02em;">TaskFlow</span>
          </div>
          <div style="width: 34px;"></div>
        </div>

        <router-outlet />
      </main>

      <app-ai-assistant />
    </div>
  `,
  styles: `
    .tf-admin-banner {
      background-color: var(--tf-accent-soft);
      border-bottom: 1px solid #c7d2fe;
      color: var(--tf-accent);
    }

    .tf-admin-return-btn {
      background-color: #fff;
      border: 1px solid #c7d2fe;
      color: var(--tf-accent);
      font-weight: 600;
      font-size: 0.78rem;
      border-radius: 7px;
      padding: 0.28rem 0.7rem;
    }

    .tf-admin-return-btn:hover {
      background-color: var(--tf-accent);
      border-color: var(--tf-accent);
      color: #fff;
    }

    .tf-mobile-bar {
      background-color: var(--tf-surface);
      border-bottom: 1px solid var(--tf-border);
      position: sticky;
      top: 0;
      z-index: 1020;
    }

    .tf-menu-btn {
      width: 34px;
      height: 34px;
      padding: 0;
      border: 1px solid var(--tf-border);
      border-radius: 8px;
      color: var(--tf-text);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background-color: var(--tf-surface);
    }

    .tf-mobile-logo {
      width: 26px;
      height: 26px;
      border-radius: 7px;
      background-color: var(--tf-accent);
      color: #fff;
      font-size: 0.85rem;
    }
  `,
})
export class UserShellComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly todoService = inject(TodoService);

  readonly mobileMenuOpen = signal<boolean>(false);

  readonly navItems = computed<NavItem[]>(() => [
    { id: 'all', label: 'All Tasks', icon: 'bi-inbox', route: '/app/all', count: this.todoService.totalCount() },
    { id: 'today', label: 'Today', icon: 'bi-sun', route: '/app/today', count: this.todoService.todayCount() },
    { id: 'upcoming', label: 'Upcoming', icon: 'bi-calendar3', route: '/app/upcoming', count: this.todoService.upcomingCount() },
    { id: 'completed', label: 'Completed', icon: 'bi-check-circle', route: '/app/completed', count: this.todoService.completedCount() },
  ]);

  readonly adminLink = computed(() =>
    this.authService.isAdmin()
      ? { label: 'Admin Console', icon: 'bi-shield-check', route: '/admin/overview' }
      : null,
  );

  ngOnInit(): void {
    this.todoService.loadTodos();
  }
}
