import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api-url.token';
import { HealthStatusResponse } from '../models/omega-api.models';

/**
 * Service for handling system health checks.
 * @description Provides methods to query the status of the backend API.
 */
@Injectable({
  providedIn: 'root',
})
export class HealthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  /**
   * Checks the health status of the API endpoint.
   * @returns {Observable<HealthStatusResponse>} An observable emitting the health status response.
   * @throws {Error} If the HTTP request fails.
   */
  checkHealth(): Observable<HealthStatusResponse> {
    return this.http.get<HealthStatusResponse>(`${this.apiUrl}/health`);
  }
}