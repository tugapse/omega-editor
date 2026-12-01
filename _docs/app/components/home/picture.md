## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **Picture** | [app/components/home/picture.ts](/app/components/home/picture.ts) |

This component is responsible for displaying an image, either by rendering an `<img>` tag using a provided URL or by displaying custom content passed via `<ng-content>` if no URL is available. Its primary function is to manage the lifecycle of fetching and displaying a specific picture identified by a unique key and version.

It serves as a presentation layer UI component within the application, integrating data fetching logic via its injected `PictureCache` service. It relies on inputs (`key`, `version`, `fetch`) to drive its state, ensuring that image loading is managed reactively based on component inputs.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `key()` | Input | Required string identifying the picture (e.g., "scene:<id>"). |
| `version()` | Input | Optional string or null/undefined indicating the specific version of the picture to load. |
| `fetch()` | Input | Required function that returns an `Observable<Blob>` for fetching the image data. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses Angular's `computed` signal (`url`) to determine the image source by querying the `PictureCache` service using the provided `key` and `version`. A `constructor` effect is used to trigger the loading process: if a `version` is present, it calls `this.cache.load(key, version, fetch)` within an `untracked` block to initiate the asynchronous data retrieval.
- **Side Effects:** Interacts with the external state managed by the injected `PictureCache` service, which implies network interaction for fetching the `Blob` data.
- **Error Handling:** No explicit error handling (try/catch) is present in the provided logic; loading failures would be managed by the `PictureCache` service implementation.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `rxjs`
- **Internal:** [../../services/picture-cache.service](/../../services/picture-cache.service.md)