import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { API_URL } from 'src/app/api/api-url.token';
import 'src/app/extensions/string-extensions';

/**
 * @description Provides the necessary configuration providers for Angular testing environments (TestBed).
 * This array configures the HTTP client to use a testing backend, sets up the router,
 * and injects the application's API URL for testing purposes.
 * @type {Array<any>}
 */
export const testProviders = [
  provideHttpClient(withXhr()),
  provideHttpClientTesting(),
  provideRouter([]),
  { provide: API_URL, useValue: 'http://localhost:5000/api' },
];