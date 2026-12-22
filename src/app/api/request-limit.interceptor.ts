import { Inject, Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable, Subscription } from 'rxjs';
import { API_URL } from './api-url.token';
import { RequestGate } from './request-gate';

/** How many requests to the API may be in flight at once. */
export const MAX_API_REQUESTS = 6;

/**
 * Queues requests to the API so that no more than MAX_API_REQUESTS are in flight at once.
 * Requests to other hosts pass straight through.
 */
@Injectable()
export class RequestLimitInterceptor implements HttpInterceptor {
  private readonly gate = new RequestGate(MAX_API_REQUESTS);

  constructor(@Inject(API_URL) private readonly apiUrl: string) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!req.url.startsWith(this.apiUrl)) return next.handle(req);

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
