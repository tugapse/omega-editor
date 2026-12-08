import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import {
  provideHttpClient,
  withInterceptorsFromDi,
  HTTP_INTERCEPTORS,
  withXhr
} from '@angular/common/http';

import { routes } from './app.routes';
import { AuthInterceptor } from './api/auth.interceptor';
import { environment } from '../environment';
import { API_URL } from './api/api-url.token';
import { appUrl } from './app-url';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    // Required to enable class-based interceptors in Standalone apps
    provideHttpClient(withXhr(), withInterceptorsFromDi()),
    // Registering the AuthInterceptor
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
    // The API's address: environment.apiUrl when set, else next to the editor at <base href>api
    // ("/api" at the root, "/omega/api" when the editor is served under /omega/).
    {
      provide: API_URL,
      useValue: environment.apiUrl ? environment.apiUrl + '/api' : new URL(appUrl('api')).pathname,
    },
  ],
};
