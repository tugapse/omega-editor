# CookieService (`src/editor/core/cookie.service.ts`)

This service manages the setting, retrieval, and deletion of HTTP cookies directly using the browser's `document.cookie` API.

## Look here to
- How to set a cookie with a specific expiration period in days.
- How to retrieve the value of a cookie given its name.
- How to completely remove a cookie from the browser.
- Where to find the implementation details for cookie persistence.

## Not here
- Configuration settings for cookie behavior: handled by the environment ([environment.md](/environment.md)).
- Logic for handling cookie serialization or complex data structures.

## How it works
### Setting a cookie
1. `setCookie(name, value, days)` is called.
2. If `days` is provided, a `Date` object is calculated to set the expiration time in UTC format.
3. `document.cookie` is set to the string format: `${name}=${value || ''}${expires}; path=/`.

### Getting a cookie
1. `getCookie(name)` is called.
2. `document.cookie` is split by semicolons (`;`) to get an array of cookie strings.
3. The code iterates through the array, trimming leading spaces from each cookie string.
4. If the cookie string starts with `${name}=`, the substring following the name equals sign is returned; otherwise, `null` is returned after checking all cookies.

### Deleting a cookie
1. `deleteCookie(name)` is called.
2. `document.cookie` is set to a specific string format that forces expiration: `${name}=; Max-Age=-99999999; path=/`.

## Changing it
### Modifying cookie expiration logic
1. Change the calculation within `setCookie` to alter how the `expires` string is generated.
2. Ensure the resulting date string conforms to `toUTCString()` format.

### Changing the cookie path scope
1. Modify the hardcoded `path=/` in `setCookie` and `deleteCookie` to a different path if cookies should be scoped differently.

## Contracts & pitfalls
- The service relies entirely on the browser's `document.cookie` API; it will not function in non-browser environments.
- The cookie path is hardcoded to `/` in all operations.
- The `getCookie` method assumes cookie values do not contain characters that would break the simple string splitting logic.

## Configuration
No configuration.
