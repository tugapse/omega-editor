import { Inject, Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable, Subscription, retry, throwError, timer } from 'rxjs';
import { API_URL } from './api-url.token';
import { RequestGate } from './request-gate';

/** How many requests to the API may be in flight at once. */
export const MAX_API_REQUESTS = 6;

/** How many requests to the API may start in any one second (the host refuses more than 20 new database connections a second). */
export const MAX_API_REQUESTS_PER_SECOND = 12;

/** How many times a GET the API answered 503 (busy) is sent again, waiting longer each time. */
export const BUSY_RETRIES = 3;
const BUSY_DELAY_MS = 500;

/**
 * Queues requests to the API so that no more than MAX_API_REQUESTS are in flight at once and no
 * more than MAX_API_REQUESTS_PER_SECOND start in a second, and sends a GET again when the API
 * answers 503 (busy). Requests to other hosts pass straight through.
 */
@Injectable()
export class RequestLimitInterceptor implements HttpInterceptor {
  private readonly gate = new RequestGate(MAX_API_REQUESTS, MAX_API_REQUESTS_PER_SECOND);

  constructor(@Inject(API_URL) private readonly apiUrl: string) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!req.url.startsWith(this.apiUrl)) return next.handle(req);
    const gated = this.gated(req, next);
    if (req.method !== 'GET') return gated;

    return gated.pipe(
      retry({
        count: BUSY_RETRIES,
        delay: (err: unknown, attempt: number) =>
          err instanceof HttpErrorResponse && err.status === 503 ? timer(BUSY_DELAY_MS * 2 ** (attempt - 1)) : throwError(() => err),
      }),
    );
  }

  /** The request, sent once the gate lets it through; each subscription waits for its own turn. */
  private gated(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return new Observable<HttpEvent<unknown>>((subscriber) => {
      let inner: Subscription | null = null;
      let started = false;
      let released = false;
      const release = () => {
        if (released) return;
        released = true;
        this.gate.leave();
      };
      const start = () => {
        started = true;
        inner = next.handle(req).subscribe({
          next: (event) => subscriber.next(event),
          error: (err) => {
            release();
            subscriber.error(err);
          },
          complete: () => {
            release();
            subscriber.complete();
          },
        });
      };
      this.gate.enter(start);

      return () => {
        if (!started) {
          this.gate.drop(start);
          return;
        }
        inner?.unsubscribe();
        release();
      };
    });
  }
}
