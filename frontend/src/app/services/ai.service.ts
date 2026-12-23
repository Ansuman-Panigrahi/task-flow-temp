import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface AskAiResponse {
  answer: string;
  referencedTasks: { id: string; title: string }[];
}

export interface GeneratedTaskSuggestion {
  title: string;
  description?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate?: string;
}

@Injectable({ providedIn: 'root' })
export class AiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/ai`;

  ask(question: string): Observable<AskAiResponse> {
    return this.http.post<AskAiResponse>(
      `${this.baseUrl}/ask`,
      { question },
      { withCredentials: true },
    );
  }

  generateTasks(prompt: string): Observable<GeneratedTaskSuggestion[]> {
    return this.http.post<GeneratedTaskSuggestion[]>(
      `${this.baseUrl}/generate-tasks`,
      { prompt },
      { withCredentials: true },
    );
  }
}
