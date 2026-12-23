import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NavItem, SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent],
  template: `
    <div class="tf-shell">
      <app-sidebar
        [items]="navItems"
        sectionLabel="Admin Console"
        secondaryLabel="Personal"
        [secondaryLink]="userLink"
        [user]="authService.user()"
        [mobileOpen]="mobileMenuOpen()"
        (closeMobile)="mobileMenuOpen.set(false)"
        (logout)="authService.logout()"
      />

      <main class="flex-grow-1 min-w-0">
        <div class="tf-mobile-bar d-md-none d-flex align-items-center justify-content-between px-3 py-2">
          <button
            type="button"
            class="btn btn-sm tf-menu-btn"
            (click)="mobileMenuOpen.set(true)"
            aria-label="Open navigation menu"
          >
            <i class="bi bi-list fs-5"></i>
          </button>
          <span class="fw-bold" style="letter-spacing: -0.02em;">TaskFlow Admin</span>
          <div style="width: 34px;"></div>
        </div>

        <router-outlet />
      </main>
    </div>
  `,
  styles: `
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
  `,
})
export class AdminShellComponent {
  readonly authService = inject(AuthService);
  readonly mobileMenuOpen = signal<boolean>(false);

  readonly navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: 'bi-grid', route: '/admin/overview' },
    { id: 'users', label: 'Users & Roles', icon: 'bi-people', route: '/admin/users' },
    { id: 'tasks', label: 'All User Tasks', icon: 'bi-list-check', route: '/admin/tasks' },
  ];

  readonly userLink = { label: 'My Tasks', icon: 'bi-inbox', route: '/app/all' };
}
