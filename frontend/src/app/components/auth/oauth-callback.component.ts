import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-oauth-callback',
  standalone: true,
  template: `
    <div class="d-flex flex-column align-items-center justify-content-center vh-100 text-secondary">
      <div class="spinner-border text-primary mb-3" role="status" style="width: 2rem; height: 2rem;">
        <span class="visually-hidden">Signing you in...</span>
      </div>
      <div class="small fw-medium">Completing sign-in...</div>
    </div>
  `,
})
export class OAuthCallbackComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.authService.loadCurrentUser(true).subscribe((user) => {
      if (!user) {
        this.router.navigate(['/login'], { queryParams: { error: 'oauth2_failed' } });
        return;
      }
      if (user.role === 'ADMIN') {
        this.router.navigate(['/admin/overview']);
      } else {
        this.router.navigate(['/app/all']);
      }
    });
  }
}
