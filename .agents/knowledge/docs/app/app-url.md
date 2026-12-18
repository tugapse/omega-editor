# AppUrl (`src/app/app-url.ts`)

This class provides a static method to calculate the absolute URL for a given path relative to the document's base URI.

## Look here to
- How do I get the absolute URL for a path relative to the current document?
- What is the base URI used when resolving paths in the application?
- How can I modify the path resolution logic in `AppUrl.to`?

## Not here
- Logic for handling complex routing structures.
- Definitions of the document's base URI itself.

## How it works
### Calculating absolute URL
1. The `AppUrl.to(path)` method receives a relative `path`.
2. It strips any leading slashes (`/`) from the `path` using `path.replace(/^\/+/, '')`.
3. It constructs a `URL` object using the cleaned path and the global `document.baseURI`.
4. It returns the resulting fully qualified absolute URL string via `.href`.

## Changing it
### Changing the base URI source
1. Modify the `AppUrl.to` method to use a different source for the base URI instead of `document.baseURI`.
2. Ensure the new source is available in the scope where `AppUrl` is used.

## Contracts & pitfalls
- The method assumes `document.baseURI` is correctly set and available in the execution environment.
- The implementation relies on standard browser `URL` object behavior for path resolution.

## Configuration
No configuration.
