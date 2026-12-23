import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="d-flex align-items-center justify-content-center min-vh-100 p-3">
      <div class="tf-card p-4 p-sm-5 text-center" style="max-width: 420px; width: 100%;">
        <div
          class="mx-auto mb-3 d-flex align-items-center justify-content-center"
          style="width: 52px; height: 52px; border-radius: 14px; background: #fef2f2; color: #dc2626; font-size: 1.4rem;"
        >
          <i class="bi bi-shield-lock"></i>
        </div>
        <h1 class="h5 fw-bold mb-2">Admin access required</h1>
        <p class="text-secondary small mb-4">
          Your account does not have permission to view this page.
        </p>
        <a routerLink="/app/all" class="btn btn-tf-primary d-inline-flex align-items-center gap-2">
          <i class="bi bi-arrow-left"></i>
          <span>Back to My Tasks</span>
        </a>
      </div>
    </div>
  `,
})
export class UnauthorizedComponent {}
