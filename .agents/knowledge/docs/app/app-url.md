# app-url.ts (app/app-url.ts)

This file provides a utility function, `appUrl`, to resolve a relative path within the application against the current page's base URL, ensuring correct asset loading even when deployed under a sub-path.

## Look here to
- How do I generate an absolute URL for an asset like 'assets/wasm/dotnet.js'?
- How can I ensure the generated URL respects the page's `<base href>` setting?
- Where is the function to resolve internal application paths to full URLs?

## Not here
- Logic for building the application or setting the `<base href>` tag itself.
- Definitions for asset paths; this function only resolves them.

## How it works
### Resolving an application path
1. The `appUrl` function receives a `path` string.
2. The leading slash (`/`) is removed from the `path` using `path.replace(/^\/+/, '')`.
3. A new `URL` object is constructed using the cleaned path and `document.baseURI`.
4. The `.href` property of the resulting `URL` object is returned as the absolute URL.

## Changing it
### Modifying URL resolution logic
1. Change the implementation inside `appUrl` if the base URI resolution needs to account for different environments (e.g., production vs. development).
2. If the path manipulation needs to be more complex than stripping a leading slash, update `path.replace(/^\/+/, '')`.

## Contracts & pitfalls
- The function relies on `document.baseURI` being correctly set in the execution environment (browser context).
- The input `path` must be a string.
- The function assumes the path provided is intended to be resolved relative to the current document's base.

## Configuration
No configuration.
