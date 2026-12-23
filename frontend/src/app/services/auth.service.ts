import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, of, tap } from 'rxjs';
import { environment } from '../environments/environment';
import { AuthUser } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _user = signal<AuthUser | null>(null);
  private readonly _checked = signal<boolean>(false);

  readonly user = this._user.asReadonly();
  readonly checked = this._checked.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);
  readonly isAdmin = computed(() => this._user()?.role === 'ADMIN');

  loadCurrentUser(force = false): Observable<AuthUser | null> {
    if (this._checked() && !force) {
      return of(this._user());
    }

    return this.http.get<AuthUser>(`${environment.apiUrl}/auth/me`, { withCredentials: true }).pipe(
      tap((user) => {
        this._user.set(user);
        this._checked.set(true);
      }),
      catchError(() => {
        this._user.set(null);
        this._checked.set(true);
        return of(null);
      }),
    );
  }

  loginWithGoogle(): void {
    window.location.href = environment.oauth2GoogleUrl;
  }

  logout(): void {
    this.http
      .post<void>(`${environment.apiUrl}/auth/logout`, {}, { withCredentials: true })
      .pipe(catchError(() => of(void 0)))
      .subscribe(() => {
        this._user.set(null);
        this._checked.set(true);
        this.router.navigate(['/login']);
      });
  }
}
