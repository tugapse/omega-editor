# RequestLimitInterceptor (`src/app/api/request-limit.interceptor.ts`)

This file implements an Angular HTTP Interceptor that throttles API requests based on concurrent limits and handles retries for 503 (busy) responses specifically for GET requests targeting the configured API URL.

## Look here to
- How to modify the maximum number of concurrent API requests allowed (`MAX_API_REQUESTS`).
- How to adjust the rate limit for new requests per second (`MAX_API_REQUESTS_PER_SECOND`).
- Where to change the retry logic for 503 errors, including the number of retries (`BUSY_RETRIES`) or the initial delay (`BUSY_DELAY_MS`).
- How to ensure only requests matching the configured API URL are throttled.

## Not here
- The definition of the API URL used for filtering requests, which is injected via `API_URL` from `./api-url.token`.
- The implementation details of the throttling mechanism itself, which resides in `RequestGate` ([./request-gate.md](/src/app/api/request-gate.md)).
- The specific HTTP error response structure, which is handled by `HttpErrorResponse` from `@angular/common/http`.

## How it works
### Request Throttling and Filtering Flow
1. The `intercept` method checks if the incoming `req` URL starts with the configured `this.apiUrl`. If not, the request passes through immediately via `next.handle(req)`.
2. If the URL matches, the request is passed to the `gated` method.
3. If the request method is not 'GET', the request proceeds through the gate without further modification.
4. For 'GET' requests, the `gated` method wraps the request execution within an Observable that uses `this.gate.enter(start)` to queue the request.
5. The `start` function executes `next.handle(req)` and subscribes to the result. Upon completion or error, it calls `release()` to signal the gate.
6. The resulting Observable from `gated` is piped with `retry`. This retry logic specifically checks if the error is an `HttpErrorResponse` with status 503.
7. If a 503 error occurs, the retry mechanism waits for an exponentially increasing delay (`BUSY_DELAY_MS * 2 ** (attempt - 1)`) up to `BUSY_RETRIES` times before failing.

### Request Cancellation Flow
1. If the Observable returned by `gated` is unsubscribed from (via the return function of the Observable), the cleanup logic executes.
2. If the request has not yet started (`!started`), `this.gate.drop(start)` is called to prevent it from starting.
3. If the request has started, the underlying subscription (`inner`) is unsubscribed, and `release()` is called to free up the gate slot.

## Changing it
### Adjusting API Scope
1. Modify the `apiUrl` constant in `./api-url.token` to include or exclude specific API endpoints.
2. Verify that the `RequestLimitInterceptor` uses the updated `apiUrl` during initialization.

### Modifying GET Retry Behavior
1. Change the `BUSY_RETRIES` constant to alter the maximum number of times a 503 response will trigger a retry.
2. Change `BUSY_DELAY_MS` to adjust the base delay before the first retry attempt.
3. If you need to handle non-503 errors differently during retries, modify the delay function within the `retry` pipe in `intercept`.

## Contracts & pitfalls
- The interceptor only applies throttling and retry logic to requests whose URL starts with the value provided by `API_URL`.
- The retry logic in `intercept` is strictly limited to `GET` requests returning a 503 status code.
- The `RequestGate` implementation must correctly manage the state transitions (enter/leave/drop) to prevent race conditions when multiple subscriptions are active.
- The cleanup function returned by the Observable in `gated` must correctly unsubscribe from `inner` if the request has started.

## Configuration
No configuration.
