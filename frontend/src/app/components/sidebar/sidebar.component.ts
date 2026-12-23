import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthUser } from '../../models/auth.model';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  route: string;
  count?: number;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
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

        <!-- Workspace Navigation -->
        <nav class="mt-3">
          <div class="tf-nav-label">{{ sectionLabel() }}</div>
          <ul class="list-unstyled d-flex flex-column gap-1 mb-0">
            @for (item of items(); track item.id) {
              <li>
                <a
                  class="tf-nav-item w-100 d-flex align-items-center justify-content-between text-decoration-none"
                  [routerLink]="item.route"
                  routerLinkActive="active"
                  (click)="closeMobile.emit()"
                >
                  <span class="d-flex align-items-center gap-2">
                    <i class="bi" [class]="item.icon"></i>
                    <span>{{ item.label }}</span>
                  </span>
                  @if (item.count !== undefined) {
                    <span class="tf-count">{{ item.count }}</span>
                  }
                </a>
              </li>
            }
          </ul>

          @if (secondaryLink()) {
            <div class="tf-nav-label mt-4">{{ secondaryLabel() }}</div>
            <ul class="list-unstyled mb-0">
              <li>
                <a
                  class="tf-nav-item tf-nav-switch w-100 d-flex align-items-center justify-content-between gap-2 text-decoration-none"
                  [routerLink]="secondaryLink()!.route"
                  (click)="closeMobile.emit()"
                >
                  <span class="d-flex align-items-center gap-2">
                    <i class="bi" [class]="secondaryLink()!.icon"></i>
                    <span>{{ secondaryLink()!.label }}</span>
                  </span>
                  <i class="bi bi-arrow-right-short fs-5 lh-1"></i>
                </a>
              </li>
            </ul>
          }
        </nav>
      </div>

      <!-- Profile footer -->
      <div class="tf-profile">
        <div class="d-flex align-items-center gap-2 mb-2">
          @if (user()?.picture) {
            <img
              [src]="user()!.picture"
              [alt]="user()!.name"
              class="tf-avatar-img"
              referrerpolicy="no-referrer"
            />
          } @else {
            <div class="tf-avatar d-flex align-items-center justify-content-center" aria-hidden="true">
              <i class="bi bi-person"></i>
            </div>
          }
          <div class="min-w-0 flex-grow-1">
            <div class="d-flex align-items-center gap-1">
              <div class="tf-profile-name text-truncate">{{ user()?.name || 'My Account' }}</div>
              @if (user()?.role === 'ADMIN') {
                <span class="tf-role-badge">ADMIN</span>
              }
            </div>
            <div class="tf-profile-sub text-truncate">{{ user()?.email || 'Personal Workspace' }}</div>
          </div>
        </div>
        <button
          type="button"
          class="btn btn-sm tf-signout-btn w-100 d-flex align-items-center justify-content-center gap-2"
          (click)="logout.emit()"
        >
          <i class="bi bi-box-arrow-right"></i>
          <span>Sign out</span>
        </button>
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

    .tf-nav-switch {
      background-color: var(--tf-accent-soft);
      border: 1px solid #c7d2fe;
      color: var(--tf-accent);
      font-weight: 600;
    }

    .tf-nav-switch i {
      color: var(--tf-accent);
    }

    .tf-nav-switch:hover {
      background-color: var(--tf-accent);
      border-color: var(--tf-accent);
      color: #fff;
    }

    .tf-nav-switch:hover i {
      color: #fff;
    }

    .tf-count {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--tf-text-muted);
      min-width: 22px;
      text-align: right;
    }

    .tf-nav-item.active .tf-count {
      color: var(--tf-accent);
    }

    .tf-profile {
      border-top: 1px solid var(--tf-border);
      padding: 0.9rem 0.35rem 0.15rem;
    }

    .tf-avatar,
    .tf-avatar-img {
      width: 34px;
      height: 34px;
      min-width: 34px;
      border-radius: 50%;
      object-fit: cover;
    }

    .tf-avatar {
      background-color: var(--tf-surface);
      border: 1px solid var(--tf-border);
      color: var(--tf-text-secondary);
      font-size: 1rem;
    }

    .tf-profile-name {
      font-size: 0.83rem;
      font-weight: 600;
      color: var(--tf-text);
      line-height: 1.25;
    }

    .tf-profile-sub {
      font-size: 0.72rem;
      color: var(--tf-text-muted);
      line-height: 1.25;
    }

    .tf-role-badge {
      font-size: 0.62rem;
      font-weight: 700;
      color: var(--tf-accent);
      background-color: var(--tf-accent-soft);
      padding: 0.1rem 0.35rem;
      border-radius: 4px;
      letter-spacing: 0.03em;
    }

    .tf-signout-btn {
      background-color: var(--tf-surface);
      border: 1px solid var(--tf-border);
      color: var(--tf-text-secondary);
      font-size: 0.78rem;
      font-weight: 500;
      border-radius: 8px;
    }

    .tf-signout-btn:hover {
      background-color: #efede8;
      color: var(--tf-text);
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
  readonly sectionLabel = input<string>('Workspace');
  readonly secondaryLabel = input<string>('Switch');
  readonly secondaryLink = input<{ label: string; icon: string; route: string } | null>(null);
  readonly user = input<AuthUser | null>(null);
  readonly mobileOpen = input<boolean>(false);

  readonly closeMobile = output<void>();
  readonly logout = output<void>();
}
