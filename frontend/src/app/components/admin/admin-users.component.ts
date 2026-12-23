import { Component, OnInit, inject, signal } from '@angular/core';
import { AdminUserSummary, UserRole } from '../../models/auth.model';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  template: `
    <div class="tf-admin-page mx-auto">
      <header class="mb-4">
        <div class="small fw-semibold text-uppercase mb-1" style="color: var(--tf-accent); letter-spacing: 0.05em;">
          Admin Console
        </div>
        <h1 class="h3 fw-bold mb-1" style="letter-spacing: -0.02em;">Users &amp; Roles</h1>
        <p class="text-secondary small mb-0">Manage RBAC permissions across registered Google accounts.</p>
      </header>

      @if (error()) {
        <div class="alert alert-danger small">{{ error() }}</div>
      }

      <div class="tf-card overflow-hidden">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr class="small text-secondary">
                <th class="ps-3">User</th>
                <th>Email</th>
                <th>Tasks</th>
                <th>Role</th>
                <th class="text-end pe-3">Action</th>
              </tr>
            </thead>
            <tbody>
              @for (user of users(); track user.id) {
                <tr>
                  <td class="ps-3 fw-medium">{{ user.name }}</td>
                  <td class="text-secondary small">{{ user.email }}</td>
                  <td class="small">{{ user.taskCount }}</td>
                  <td>
                    <span
                      class="badge"
                      [class]="user.role === 'ADMIN' ? 'text-bg-primary' : 'text-bg-light border text-secondary'"
                    >
                      {{ user.role }}
                    </span>
                  </td>
                  <td class="text-end pe-3">
                    <button
                      type="button"
                      class="btn btn-sm btn-tf-ghost py-1 px-2"
                      [disabled]="user.id === authService.user()?.id"
                      (click)="toggleRole(user)"
                    >
                      {{ user.role === 'ADMIN' ? 'Set USER' : 'Make ADMIN' }}
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="text-center text-secondary small py-4">No users found.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: `
    .tf-admin-page {
      max-width: 960px;
      padding: 2rem 1.75rem 3.5rem;
    }

    @media (max-width: 767.98px) {
      .tf-admin-page {
        padding: 1.25rem 1rem 2.5rem;
      }
    }
  `,
})
export class AdminUsersComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  readonly authService = inject(AuthService);

  readonly users = signal<AdminUserSummary[]>([]);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.adminService.listUsers().subscribe({
      next: (data) => this.users.set(data),
      error: () => this.error.set('Could not load users.'),
    });
  }

  toggleRole(user: AdminUserSummary): void {
    const nextRole: UserRole = user.role === 'ADMIN' ? 'USER' : 'ADMIN';
    this.adminService.updateUserRole(user.id, nextRole).subscribe({
      next: (updated) =>
        this.users.update((list) => list.map((u) => (u.id === updated.id ? updated : u))),
      error: () => this.error.set('Failed to update user role.'),
    });
  }
}
