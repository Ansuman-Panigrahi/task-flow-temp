import { Component, OnInit, inject, signal } from '@angular/core';
import { AdminOverview } from '../../models/auth.model';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  template: `
    <div class="tf-admin-page mx-auto">
      <header class="mb-4">
        <div class="small fw-semibold text-uppercase mb-1" style="color: var(--tf-accent); letter-spacing: 0.05em;">
          Admin Console
        </div>
        <h1 class="h3 fw-bold mb-1" style="letter-spacing: -0.02em;">System Overview</h1>
        <p class="text-secondary small mb-0">High-level summary of users, roles, and tasks across TaskFlow.</p>
      </header>

      @if (error()) {
        <div class="alert alert-danger small">{{ error() }}</div>
      }

      @if (overview(); as stats) {
        <div class="row g-3">
          <div class="col-6 col-md-4">
            <div class="tf-card p-3">
              <div class="text-secondary small mb-1">Total Users</div>
              <div class="fs-3 fw-bold">{{ stats.totalUsers }}</div>
            </div>
          </div>
          <div class="col-6 col-md-4">
            <div class="tf-card p-3">
              <div class="text-secondary small mb-1">Admins</div>
              <div class="fs-3 fw-bold" style="color: var(--tf-accent);">{{ stats.adminCount }}</div>
            </div>
          </div>
          <div class="col-6 col-md-4">
            <div class="tf-card p-3">
              <div class="text-secondary small mb-1">Total Tasks</div>
              <div class="fs-3 fw-bold">{{ stats.totalTasks }}</div>
            </div>
          </div>
          <div class="col-6 col-md-4">
            <div class="tf-card p-3">
              <div class="text-secondary small mb-1">Pending Tasks</div>
              <div class="fs-3 fw-bold">{{ stats.pendingTasks }}</div>
            </div>
          </div>
          <div class="col-6 col-md-4">
            <div class="tf-card p-3">
              <div class="text-secondary small mb-1">Completed Tasks</div>
              <div class="fs-3 fw-bold text-success">{{ stats.completedTasks }}</div>
            </div>
          </div>
          <div class="col-6 col-md-4">
            <div class="tf-card p-3">
              <div class="text-secondary small mb-1">Overdue Tasks</div>
              <div class="fs-3 fw-bold text-danger">{{ stats.overdueTasks }}</div>
            </div>
          </div>
        </div>
      } @else if (!error()) {
        <div class="text-secondary small">Loading overview...</div>
      }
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
export class AdminOverviewComponent implements OnInit {
  private readonly adminService = inject(AdminService);

  readonly overview = signal<AdminOverview | null>(null);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.adminService.getOverview().subscribe({
      next: (data) => this.overview.set(data),
      error: () => this.error.set('Could not load admin overview.'),
    });
  }
}
