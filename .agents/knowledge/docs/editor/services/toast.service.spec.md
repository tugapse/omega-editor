# ToastServiceSpec (`editor/services/toast.service.spec.ts`)

This file contains unit tests verifying the behavior of the `ToastService` regarding message display and automatic hiding based on configured duration.

## Look here to
- verify the default behavior of `ToastService.show()` regarding message display and timeout
- test how `ToastService` handles messages with a zero duration
- confirm that a new message overrides a previously displayed message in `ToastService`

## Not here
- The implementation details of `ToastService` itself ([./toast.service.md]).
- The definition of the `TOAST_DURATION` constant ([./toast.service.md]).

## How it works
### Testing message display and timeout
1. Instantiate `ToastService`.
2. Call `toast.show('Copied')`.
3. Assert `toast.message()` returns 'Copied'.
4. Advance time by `TOAST_DURATION` using `tick(TOAST_DURATION)`.
5. Assert `toast.message()` is `null`.

### Testing message override with zero duration
1. Instantiate `ToastService`.
2. Call `toast.show('Saving...', 0)`.
3. Advance time by `TOAST_DURATION * 2` using `tick(TOAST_DURATION * 2)`.
4. Assert `toast.message()` is 'Saving...'.
5. Call `toast.show('Saved')`.
6. Assert `toast.message()` is 'Saved'.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The tests rely on the asynchronous nature of `fakeAsync` and `tick` from `@angular/core/testing`.
- The second test assumes that a zero-duration message persists until explicitly overwritten by a subsequent call to `toast.show()`.

## Configuration
No configuration.
