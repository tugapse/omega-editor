import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api-url.token';
import {
  ApiTokenListResponse,
  CreateApiTokenRequest,
  CreatedApiTokenResponse,
  MessageResponse,
  OAuthAuthorizeRequest,
  OAuthAuthorizeResponse,
  OAuthClientInfoResponse,
} from '../models/omega-api.models';

/**
 * API client for Personal Access Tokens (/api/users/me/tokens) and OAuth 2.1 consent (/api/oauth/*).
 */
@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  listTokens(): Observable<ApiTokenListResponse> {
    return this.http.get<ApiTokenListResponse>(`${this.apiUrl}/users/me/tokens`);
  }

  createToken(payload: CreateApiTokenRequest): Observable<CreatedApiTokenResponse> {
    return this.http.post<CreatedApiTokenResponse>(`${this.apiUrl}/users/me/tokens`, payload);
  }

  revokeToken(tokenId: string): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.apiUrl}/users/me/tokens/${tokenId}`);
  }

  getOAuthClient(clientId: string): Observable<OAuthClientInfoResponse> {
    return this.http.get<OAuthClientInfoResponse>(`${this.apiUrl}/oauth/clients/${encodeURIComponent(clientId)}`);
  }

  approveOAuth(payload: OAuthAuthorizeRequest): Observable<OAuthAuthorizeResponse> {
    return this.http.post<OAuthAuthorizeResponse>(`${this.apiUrl}/oauth/authorize`, payload);
  }
}
