import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthUser } from '../../models/auth.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="tf-auth-page d-flex align-items-center justify-content-center p-3">
      <div class="tf-card tf-auth-card p-4 p-sm-5">
        <div class="text-center mb-4">
          <div class="tf-auth-logo mx-auto mb-3 d-flex align-items-center justify-content-center">
            <i class="bi bi-check2-square"></i>
          </div>
          <h1 class="h4 fw-bold mb-1" style="letter-spacing: -0.02em;">Welcome to TaskFlow</h1>
          <p class="text-secondary small mb-0">
            {{ mode() === 'login' ? 'Sign in to access your workspace.' : 'Create your account to get started.' }}
          </p>
        </div>

        <div class="tf-mode-tabs d-grid mb-3" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            class="btn btn-sm"
            [class.active]="mode() === 'login'"
            (click)="switchMode('login')"
          >
            Sign In
          </button>
          <button
            type="button"
            class="btn btn-sm"
            [class.active]="mode() === 'register'"
            (click)="switchMode('register')"
          >
            Create Account
          </button>
        </div>

        @if (errorMessage()) {
          <div class="alert alert-danger py-2 px-3 small mb-3" role="alert">
            <i class="bi bi-exclamation-circle me-1"></i>
            {{ errorMessage() }}
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          @if (mode() === 'register') {
            <div class="mb-3">
              <label for="auth-name" class="form-label small fw-medium mb-1">Full Name</label>
              <input
                id="auth-name"
                type="text"
                class="form-control"
                formControlName="name"
                placeholder="Jane Doe"
                autocomplete="name"
              />
            </div>
          }

          <div class="mb-3">
            <label for="auth-email" class="form-label small fw-medium mb-1">Email</label>
            <input
              id="auth-email"
              type="email"
              class="form-control"
              formControlName="email"
              placeholder="you@example.com"
              autocomplete="email"
            />
          </div>

          <div class="mb-3">
            <label for="auth-password" class="form-label small fw-medium mb-1">Password</label>
            <input
              id="auth-password"
              type="password"
              class="form-control"
              formControlName="password"
              [placeholder]="mode() === 'register' ? 'At least 6 characters' : 'Enter your password'"
              [autocomplete]="mode() === 'register' ? 'new-password' : 'current-password'"
            />
          </div>

          <button
            type="submit"
            class="btn btn-tf-primary w-100 py-2 d-flex align-items-center justify-content-center gap-2"
            [disabled]="submitting()"
          >
            @if (submitting()) {
              <span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
            }
            <span>{{ mode() === 'login' ? 'Sign In' : 'Create Account' }}</span>
          </button>
        </form>

        @if (mode() === 'login') {
          <div class="mt-4 pt-3 border-top">
            <div class="text-muted small text-center mb-2">Quick-fill demo accounts (RBAC)</div>
            <div class="d-flex gap-2">
              <button
                type="button"
                class="btn btn-sm tf-demo-btn flex-grow-1"
                (click)="fillDemo('admin@taskflow.local', 'Admin@123')"
              >
                <i class="bi bi-shield-check me-1"></i>Admin
              </button>
              <button
                type="button"
                class="btn btn-sm tf-demo-btn flex-grow-1"
                (click)="fillDemo('user@taskflow.local', 'User@123')"
              >
                <i class="bi bi-person me-1"></i>User
              </button>
            </div>
          </div>
        }

        <div class="mt-3 text-center text-muted small" style="font-size: 0.72rem;">
          Secured with self-hosted OAuth2 JWT server &amp; role-based access control.
        </div>
      </div>
    </div>
  `,
  styles: `
    .tf-auth-page {
      min-height: 100vh;
      background-color: var(--tf-bg);
    }

    .tf-auth-card {
      width: 100%;
      max-width: 420px;
      border-radius: 16px;
      box-shadow: var(--tf-shadow-md);
    }

    .tf-auth-logo {
      width: 48px;
      height: 48px;
      border-radius: 13px;
      background-color: var(--tf-accent);
      color: #fff;
      font-size: 1.5rem;
      box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25);
    }

    .tf-mode-tabs {
      grid-template-columns: 1fr 1fr;
      background-color: #f3f2ee;
      border-radius: 9px;
      padding: 3px;
      gap: 3px;
    }

    .tf-mode-tabs .btn {
      border: 0;
      border-radius: 7px;
      font-weight: 600;
      color: var(--tf-text-secondary);
      padding: 0.42rem 0.6rem;
    }

    .tf-mode-tabs .btn.active {
      background-color: #fff;
      color: var(--tf-text);
      box-shadow: 0 1px 2px rgba(16, 24, 40, 0.08);
    }

    .tf-demo-btn {
      background-color: #f8f8f6;
      border: 1px solid var(--tf-border);
      color: var(--tf-text-secondary);
      font-weight: 500;
      border-radius: 8px;
    }

    .tf-demo-btn:hover {
      background-color: #efede8;
      color: var(--tf-text);
    }
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly mode = signal<'login' | 'register'>('login');
  readonly submitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  switchMode(next: 'login' | 'register'): void {
    this.mode.set(next);
    this.errorMessage.set(null);
    const nameCtrl = this.form.controls.name;
    if (next === 'register') {
      nameCtrl.setValidators([Validators.required, Validators.maxLength(150)]);
    } else {
      nameCtrl.clearValidators();
    }
    nameCtrl.updateValueAndValidity();
  }

  fillDemo(email: string, password: string): void {
    this.mode.set('login');
    this.form.patchValue({ email, password });
    this.errorMessage.set(null);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set(
        this.mode() === 'register'
          ? 'Please enter a valid name, email, and password (6+ characters).'
          : 'Please enter a valid email and password.',
      );
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);

    const { name, email, password } = this.form.getRawValue();
    const request$ =
      this.mode() === 'login'
        ? this.authService.login(email, password)
        : this.authService.register(name, email, password);

    request$.subscribe({
      next: (user) => this.redirectAfterAuth(user),
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.errorMessage.set(
          err.error?.message || 'Authentication failed. Please check your credentials.',
        );
      },
    });
  }

  private redirectAfterAuth(user: AuthUser): void {
    this.submitting.set(false);
    if (user.role === 'ADMIN') {
      this.router.navigate(['/admin/overview']);
    } else {
      this.router.navigate(['/app/all']);
    }
  }
}
