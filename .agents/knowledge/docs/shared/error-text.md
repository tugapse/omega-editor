# ErrorText (`src/shared/error-text.ts`)

This file provides a static utility class, `ErrorText`, responsible for generating user-friendly error messages from HTTP error responses or a provided fallback string.

## Look here to
- How to format a message when an `HttpErrorResponse` is received?
- What is the fallback message used if the error cannot be parsed?
- How to handle the specific case where `err.status` is 0 in `ErrorText.of`?

## Not here
- The definition of `HttpErrorResponse`: provided by `@angular/common/http`.
- The translation mechanism: handled by `scoped` from [i18n/i18n.md].

## How it works
### Generating an error string from HTTP response
1. The static method `ErrorText.of(err, fallback)` is called.
2. It checks if `err` is an instance of `HttpErrorResponse`.
3. If true, it attempts to extract a detail string from `err.error?.detail` or `err.error?.message`.
4. If the extracted detail is a non-empty string, it is returned immediately.
5. If the detail is not a string or is empty, it checks if `err.status` is 0; if so, it returns the translated string for 'status.server_unreachable' using `tr`.
6. If `err` is not an `HttpErrorResponse` or none of the above conditions are met, the provided `fallback` string is returned.

## Changing it
### Modifying HTTP error parsing logic
1. Adjust the logic inside `ErrorText.of` to check for different properties on `err.error` instead of `detail` or `message`.
2. Ensure the new property check is guarded by type checks to maintain runtime safety.
3. Verify that the fallback path correctly uses the provided `fallback` string if HTTP parsing fails.

## Contracts & pitfalls
- The function assumes that if `err` is an `HttpErrorResponse`, `err.error` might be an object containing `detail` or `message`.
- If `err.status` is 0, the system relies on the translation key 'status.server_unreachable' existing in the localization system.
- The function returns a string; consumers must handle potential empty strings if the fallback is empty.

## Configuration
No configuration.
