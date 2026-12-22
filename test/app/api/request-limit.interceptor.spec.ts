import { fakeAsync, tick } from '@angular/core/testing';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { BUSY_RETRIES, MAX_API_REQUESTS, RequestLimitInterceptor } from '../../../src/app/api/request-limit.interceptor';

/** A backend whose requests stay open until the test ends them. */
class HeldBackend implements HttpHandler {
  readonly open: Array<Subject<HttpEvent<unknown>>> = [];

  handle(): Observable<HttpEvent<unknown>> {
    const s = new Subject<HttpEvent<unknown>>();
    this.open.push(s);
    return s;
  }

  finish(i: number): void {
    this.open[i].next(new HttpResponse({ status: 200 }));
    this.open[i].complete();
  }
}

describe('RequestLimitInterceptor', () => {
  const api = (n: number) => new HttpRequest('GET', `/api/projects/p/assets/${n}/text`);

  it('keeps at most MAX_API_REQUESTS API requests in flight', () => {
    const backend = new HeldBackend();
    const limit = new RequestLimitInterceptor('/api');
    let done = 0;
    for (let i = 0; i < MAX_API_REQUESTS + 3; i++) limit.intercept(api(i), backend).subscribe({ complete: () => done++ });
    expect(backend.open.length).toBe(MAX_API_REQUESTS);

    backend.finish(0);
    expect(done).toBe(1);
    expect(backend.open.length).toBe(MAX_API_REQUESTS + 1);
  });

  it('frees the place of a failed request', () => {
    const backend = new HeldBackend();
    const limit = new RequestLimitInterceptor('/api');
    const errors: unknown[] = [];
    for (let i = 0; i < MAX_API_REQUESTS + 1; i++) limit.intercept(api(i), backend).subscribe({ error: (e) => errors.push(e) });
    backend.open[0].error('boom');
    expect(errors).toEqual(['boom']);
    expect(backend.open.length).toBe(MAX_API_REQUESTS + 1);
  });

  it('frees the place of a cancelled request, and never sends a cancelled waiting one', () => {
    const backend = new HeldBackend();
    const limit = new RequestLimitInterceptor('/api');
    const subs = Array.from({ length: MAX_API_REQUESTS + 2 }, (_, i) => limit.intercept(api(i), backend).subscribe());
    subs[MAX_API_REQUESTS].unsubscribe(); // waiting: dropped
    subs[0].unsubscribe(); // in flight: its place goes to the next waiting one
    expect(backend.open.length).toBe(MAX_API_REQUESTS + 1);
  });

  it('lets requests to other hosts through at once', () => {
    const backend = new HeldBackend();
    const limit = new RequestLimitInterceptor('/api');
    for (let i = 0; i < MAX_API_REQUESTS + 4; i++) limit.intercept(new HttpRequest('GET', `https://cdn.example/x${i}.js`), backend).subscribe();
    expect(backend.open.length).toBe(MAX_API_REQUESTS + 4);
  });

  it('sends a GET again when the API is busy (503), and gives up after BUSY_RETRIES', fakeAsync(() => {
    const backend = new HeldBackend();
    const limit = new RequestLimitInterceptor('/api');
    const errors: unknown[] = [];
    let ok = 0;
    limit.intercept(api(1), backend).subscribe({ next: () => ok++, error: (e) => errors.push(e) });
    backend.open[0].error(new HttpErrorResponse({ status: 503 }));
    tick(500);
    expect(backend.open.length).toBe(2);
    backend.finish(1);
    expect(ok).toBe(1);
    expect(errors.length).toBe(0);

    limit.intercept(api(2), backend).subscribe({ error: (e) => errors.push(e) });
    for (let i = 0; i <= BUSY_RETRIES; i++) {
      backend.open[backend.open.length - 1].error(new HttpErrorResponse({ status: 503 }));
      tick(5000);
    }
    expect(errors.length).toBe(1);
  }));

  it('never sends a failed POST again, nor a GET that failed for another reason', fakeAsync(() => {
    const backend = new HeldBackend();
    const limit = new RequestLimitInterceptor('/api');
    const errors: unknown[] = [];
    limit.intercept(new HttpRequest('POST', '/api/projects', {}), backend).subscribe({ error: (e) => errors.push(e) });
    backend.open[0].error(new HttpErrorResponse({ status: 503 }));
    limit.intercept(api(3), backend).subscribe({ error: (e) => errors.push(e) });
    backend.open[1].error(new HttpErrorResponse({ status: 500 }));
    tick(5000);
    expect(backend.open.length).toBe(2);
    expect(errors.length).toBe(2);
  }));
});
