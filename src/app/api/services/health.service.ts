import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api-url.token';
import { HealthStatusResponse } from '../models/omega-api.models';

/**
 * Service for handling system health checks.
 */
@Injectable({
  providedIn: 'root',
})
export class HealthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  /** GET /api/health (public, no token needed). */
  checkHealth(): Observable<HealthStatusResponse> {
    return this.http.get<HealthStatusResponse>(`${this.apiUrl}/health`);
  }
}
