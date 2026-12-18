# FileDownloadService (`shared/file-download.service.ts`)

This service provides the functionality to trigger a browser download of a file content provided as a Blob object.

## Look here to
- How to force a file download in the browser from a service?
- Where is the method to save a file blob to the user's disk?
- How to ensure the temporary object URL is cleaned up after download?

## Not here
- Logic for fetching the Blob content itself (this service only handles the saving).
- Configuration for download behavior (e.g., MIME type hints are not configurable here).

## How it works
### Saving a file
1. `save(blob: Blob, name: string)` is called with the file content and desired name.
2. `URL.createObjectURL(blob)` generates a temporary URL pointing to the blob data.
3. An anchor element (`<a>`) is created, its `href` is set to the temporary URL, and its `download` attribute is set to the provided `name`.
4. `link.click()` programmatically triggers the download in the browser.
5. A `setTimeout` is scheduled to call `URL.revokeObjectURL(url)` after 2000ms to release the browser's memory associated with the object URL.

## Changing it
### Changing the cleanup delay
1. Modify the `setTimeout` delay value within the `save` method in `shared/file-download.service.ts`.

## Contracts & pitfalls
- The `save` method assumes a browser environment where `document` and `URL` are available.
- The temporary object URL is revoked after a fixed 2000ms delay, which might be too short for very large files or slow network conditions.

## Configuration
No configuration.
