# ToastService Spec (`editor/shell/toast/toast.service.spec.ts`)

This file contains unit tests for the `ToastService`, verifying its behavior regarding message display and automatic dismissal based on `TOAST_DURATION`.

## Look here to
- verify how `ToastService` handles message dismissal timing
- check if a zero-duration toast message persists correctly
- test the interaction between `toast.show()` calls in sequence

## Not here
- The implementation details of `ToastService` itself (see [editor/shell/toast/toast.service.md](/editor/shell/toast/toast.service.md)).
- The definition of `TOAST_DURATION` (see [editor/shell/toast/toast.service.md](/editor/shell/toast/toast.service.md)).

## How it works
### Testing message dismissal after duration
1. Instantiate `ToastService`.
2. Call `toast.show('Copied')`.
3. Assert `toast.message()` is 'Copied'.
4. Advance time by `TOAST_DURATION` using `tick(TOAST_DURATION)`.
5. Assert `toast.message()` is `null`.

### Testing zero-duration message persistence
1. Instantiate `ToastService`.
2. Call `toast.show('Saving...', 0)`.
3. Advance time by `TOAST_DURATION * 2` using `tick(TOAST_DURATION * 2)`.
4. Assert `toast.message()` is 'Saving...'.
5. Call `toast.show('Saved')`.
6. Assert `toast.message()` is 'Saved'.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The tests rely on the asynchronous nature provided by `fakeAsync` and `tick` from `@angular/core/testing`.
- The behavior hinges on the constant `TOAST_DURATION` being correctly defined in `toast.service.ts`.

## Configuration
No configuration.
