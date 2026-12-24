import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, RouteReuseStrategy } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS, withXhr } from '@angular/common/http';

import { routes } from './app.routes';
import { EditorReuseStrategy } from './routing/editor-reuse.strategy';
import { AuthInterceptor } from './api/auth.interceptor';
import { RequestLimitInterceptor } from './api/request-limit.interceptor';
import { environment } from '../environment';
import { API_URL } from './api/api-url.token';
import { AppUrl } from './app-url';

/**
 * @description Configuration object for the Angular application.
 * This configures routing, HTTP client services, and registers necessary interceptors
 * and API URL providers for the application to function correctly.
 * @type {ApplicationConfig}
 */
export const appConfig: ApplicationConfig = {
  providers: [
    /**
     * @description Configures zone change detection, enabling event coalescing for performance.
     * @type {import('@angular/core').ProvideZoneChangeDetectionOptions}
     */
    provideZoneChangeDetection({ eventCoalescing: true }),
    /**
     * @description Provides the application router configuration.
     * @type {import('@angular/router').Router}
     */
    provideRouter(routes),
    { provide: RouteReuseStrategy, useExisting: EditorReuseStrategy },
    // Required to enable class-based interceptors in Standalone apps
    /**
     * @description Configures the HTTP client, enabling XHR support and interceptor integration via Dependency Injection.
     * @type {import('@angular/common/http').HttpClient}
     */
    provideHttpClient(withXhr(), withInterceptorsFromDi()),
    // Registering the AuthInterceptor
    /**
     * @description Registers the AuthInterceptor to automatically handle authentication logic for HTTP requests.
     * @type {import('@angular/common/http').Provider}
     */
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
    // Last, so that it gates each request as it is really sent: at most a few in flight at once.
    {
      provide: HTTP_INTERCEPTORS,
      useClass: RequestLimitInterceptor,
      multi: true,
    },
    // The API's address: environment.apiUrl when set, else next to the editor at <base href>api
    // ("/api" at the root, "/omega/api" when the editor is served under /omega/).
    /**
     * @description Provides the base URL for API requests. It uses the environment's apiUrl if available,
     * otherwise it constructs the URL based on the application's base path.
     * @type {import('./api/api-url.token').API_URL}
     */
    {
      provide: API_URL,
      useValue: environment.apiUrl ? environment.apiUrl + '/api' : new URL(AppUrl.to('api')).pathname,
    },
  ],
};