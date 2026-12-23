import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import {
  AdminOverview,
  AdminTask,
  AdminUserSummary,
  PageResponse,
  UserRole,
} from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/admin`;

  getOverview(): Observable<AdminOverview> {
    return this.http.get<AdminOverview>(`${this.baseUrl}/overview`, { withCredentials: true });
  }

  listUsers(): Observable<AdminUserSummary[]> {
    return this.http.get<AdminUserSummary[]>(`${this.baseUrl}/users`, { withCredentials: true });
  }

  updateUserRole(userId: string, role: UserRole): Observable<AdminUserSummary> {
    return this.http.patch<AdminUserSummary>(
      `${this.baseUrl}/users/${userId}/role`,
      { role },
      { withCredentials: true },
    );
  }

  listAllTasks(): Observable<PageResponse<AdminTask>> {
    return this.http.get<PageResponse<AdminTask>>(`${this.baseUrl}/tasks?size=100`, {
      withCredentials: true,
    });
  }

  deleteTask(taskId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/tasks/${taskId}`, { withCredentials: true });
  }
}
