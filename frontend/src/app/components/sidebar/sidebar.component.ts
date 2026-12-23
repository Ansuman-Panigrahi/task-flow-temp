import { Component, input, output } from '@angular/core';
import { NavView } from '../../models/todo.model';

export interface NavItem {
  id: NavView;
  label: string;
  icon: string;
  count: number;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  template: `
    @if (mobileOpen()) {
      <div class="tf-backdrop d-md-none" (click)="closeMobile.emit()" aria-hidden="true"></div>
    }

    <aside
      class="tf-sidebar d-flex flex-column justify-content-between"
      [class.open]="mobileOpen()"
      aria-label="Primary navigation"
    >
      <div>
        <!-- Brand -->
        <div class="tf-brand d-flex align-items-center justify-content-between">
          <div class="d-flex align-items-center gap-2">
            <span class="tf-logo d-inline-flex align-items-center justify-content-center">
              <i class="bi bi-check2-square"></i>
            </span>
            <span class="tf-brand-name">TaskFlow</span>
          </div>
          <button
            type="button"
            class="btn btn-sm btn-link text-secondary d-md-none p-1"
            (click)="closeMobile.emit()"
            aria-label="Close navigation menu"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- Navigation -->
        <nav class="mt-3">
          <div class="tf-nav-label">Workspace</div>
          <ul class="list-unstyled d-flex flex-column gap-1 mb-0">
            @for (item of items(); track item.id) {
              <li>
                <button
                  type="button"
                  class="tf-nav-item w-100 d-flex align-items-center justify-content-between"
                  [class.active]="activeView() === item.id"
                  (click)="onSelect(item.id)"
                  [attr.aria-current]="activeView() === item.id ? 'page' : null"
                >
                  <span class="d-flex align-items-center gap-2">
                    <i class="bi" [class]="item.icon"></i>
                    <span>{{ item.label }}</span>
                  </span>
                  <span class="tf-count" [class.active]="activeView() === item.id">
                    {{ item.count }}
                  </span>
                </button>
              </li>
            }
          </ul>
        </nav>
      </div>

      <!-- Profile footer -->
      <div class="tf-profile d-flex align-items-center gap-2">
        <div class="tf-avatar d-flex align-items-center justify-content-center" aria-hidden="true">
          <i class="bi bi-person"></i>
        </div>
        <div class="min-w-0">
          <div class="tf-profile-name text-truncate">My Account</div>
          <div class="tf-profile-sub text-truncate">Personal Workspace</div>
        </div>
      </div>
    </aside>
  `,
  styles: `
    .tf-sidebar {
      width: var(--tf-sidebar-width);
      min-width: var(--tf-sidebar-width);
      background-color: var(--tf-sidebar-bg);
      border-right: 1px solid var(--tf-border);
      padding: 1.25rem 0.9rem;
      height: 100vh;
      position: sticky;
      top: 0;
      z-index: 1040;
    }

    .tf-brand {
      padding: 0.25rem 0.5rem 0.75rem;
    }

    .tf-logo {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      background-color: var(--tf-accent);
      color: #fff;
      font-size: 1rem;
      box-shadow: 0 2px 6px rgba(79, 70, 229, 0.28);
    }

    .tf-brand-name {
      font-size: 1.05rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--tf-text);
    }

    .tf-nav-label {
      font-size: 0.7rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--tf-text-muted);
      padding: 0 0.65rem;
      margin-bottom: 0.45rem;
    }

    .tf-nav-item {
      border: 0;
      background: transparent;
      color: var(--tf-text-secondary);
      font-size: 0.875rem;
      font-weight: 500;
      padding: 0.55rem 0.7rem;
      border-radius: 8px;
      transition: background-color 0.14s ease, color 0.14s ease;
      text-align: left;
    }

    .tf-nav-item i {
      font-size: 1rem;
      color: var(--tf-text-muted);
      transition: color 0.14s ease;
    }

    .tf-nav-item:hover {
      background-color: rgba(30, 36, 48, 0.05);
      color: var(--tf-text);
    }

    .tf-nav-item:hover i {
      color: var(--tf-text-secondary);
    }

    .tf-nav-item.active {
      background-color: var(--tf-surface);
      color: var(--tf-text);
      font-weight: 600;
      box-shadow: 0 1px 2px rgba(16, 24, 40, 0.06);
    }

    .tf-nav-item.active i {
      color: var(--tf-accent);
    }

    .tf-count {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--tf-text-muted);
      min-width: 22px;
      text-align: right;
    }

    .tf-count.active {
      color: var(--tf-accent);
    }

    .tf-profile {
      border-top: 1px solid var(--tf-border);
      padding: 0.9rem 0.5rem 0.15rem;
    }

    .tf-avatar {
      width: 34px;
      height: 34px;
      min-width: 34px;
      border-radius: 50%;
      background-color: var(--tf-surface);
      border: 1px solid var(--tf-border);
      color: var(--tf-text-secondary);
      font-size: 1rem;
    }

    .tf-profile-name {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--tf-text);
      line-height: 1.25;
    }

    .tf-profile-sub {
      font-size: 0.74rem;
      color: var(--tf-text-muted);
      line-height: 1.25;
    }

    @media (max-width: 991.98px) {
      .tf-sidebar {
        width: 228px;
        min-width: 228px;
      }
    }

    @media (max-width: 767.98px) {
      .tf-sidebar {
        position: fixed;
        top: 0;
        left: 0;
        bottom: 0;
        width: 268px;
        min-width: 268px;
        transform: translateX(-100%);
        transition: transform 0.22s ease;
        box-shadow: var(--tf-shadow-md);
      }

      .tf-sidebar.open {
        transform: translateX(0);
      }
    }
  `,
})
export class SidebarComponent {
  readonly items = input.required<NavItem[]>();
  readonly activeView = input.required<NavView>();
  readonly mobileOpen = input<boolean>(false);

  readonly selectView = output<NavView>();
  readonly closeMobile = output<void>();

  onSelect(view: NavView): void {
    this.selectView.emit(view);
    this.closeMobile.emit();
  }
}
