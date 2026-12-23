import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  template: `
    <div class="tf-auth-page d-flex align-items-center justify-content-center p-3">
      <div class="tf-card tf-auth-card p-4 p-sm-5 text-center">
        <div class="tf-auth-logo mx-auto mb-3 d-flex align-items-center justify-content-center">
          <i class="bi bi-check2-square"></i>
        </div>
        <h1 class="h4 fw-bold mb-1" style="letter-spacing: -0.02em;">Welcome to TaskFlow</h1>
        <p class="text-secondary small mb-4">
          Sign in with your Google account to manage your tasks securely.
        </p>

        @if (errorMessage) {
          <div class="alert alert-danger py-2 px-3 small text-start mb-3" role="alert">
            <i class="bi bi-exclamation-circle me-1"></i>
            {{ errorMessage }}
          </div>
        }

        <button
          type="button"
          class="btn tf-google-btn w-100 d-flex align-items-center justify-content-center gap-2 py-2"
          (click)="signIn()"
        >
          <i class="bi bi-google text-danger"></i>
          <span>Continue with Google</span>
        </button>

        <div class="mt-4 pt-3 border-top text-muted small">
          Protected with OAuth2, HttpOnly JWT cookies &amp; role-based access control.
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
      max-width: 410px;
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

    .tf-google-btn {
      background-color: #fff;
      border: 1px solid var(--tf-border-strong);
      color: var(--tf-text);
      font-weight: 600;
      font-size: 0.9rem;
      border-radius: 9px;
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }

    .tf-google-btn:hover {
      background-color: #f8f8f6;
      border-color: #bfbbb0;
    }
  `,
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  readonly errorMessage = this.getErrorMessage(this.route.snapshot.queryParamMap.get('error'));

  signIn(): void {
    this.authService.loginWithGoogle();
  }

  private getErrorMessage(code: string | null): string | null {
    if (!code) return null;
    if (code === 'missing_profile') return 'Google did not return the required email profile.';
    return 'Sign-in could not be completed. Please try again.';
  }
}
