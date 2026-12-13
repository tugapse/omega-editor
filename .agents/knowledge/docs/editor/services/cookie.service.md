# CookieService (`editor/services/cookie.service.ts`)

This service provides methods to interact with browser cookies, allowing setting, retrieval, and deletion of cookie values via the `document.cookie` API.

## Look here to
- how to set a cookie with a specific expiration duration in days
- how to retrieve the value of a cookie given its name
- how to remove a cookie from the browser
- what the default path for cookies set by this service is

## Not here
- logic for cookie parsing beyond simple string splitting
- persistence mechanisms other than browser cookies

## How it works
### Setting a Cookie
1. `setCookie(name, value, days)` is called.
2. If `days` is provided, an expiration date is calculated and formatted into the `expires` string.
3. `document.cookie` is set to the string format: `${name}=${value || ''}${expires}; path=/`.

### Getting a Cookie
1. `getCookie(name)` is called.
2. `document.cookie` is split by semicolons to get all cookie strings.
3. The code iterates through the parts, trimming leading whitespace.
4. If a part starts with `${name}=`, the value is extracted and returned; otherwise, `null` is returned after checking all parts.

### Deleting a Cookie
1. `deleteCookie(name)` is called.
2. `document.cookie` is set to `${name}=; Max-Age=-99999999; path=/` to force immediate expiration.

## Changing it
### Changing Cookie Path
1. Modify the hardcoded path `/` in `setCookie` and `deleteCookie` to a different value if cookies need to be scoped differently.

## Contracts & pitfalls
- Cookies are written directly to `document.cookie`, relying on browser implementation details.
- The default cookie path for all operations is `/`.
- `getCookie` assumes standard cookie formatting (name=value; other=other).
- If `value` is empty in `setCookie`, it is set as an empty string in the cookie.

## Configuration
No configuration.
