## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Picture | [app/components/home/picture.ts](/app/components/home/picture.ts) |

This component is responsible for rendering an image based on a provided key and version. It manages the lifecycle of fetching and displaying the image, either by loading it from a local cache or by displaying fallback content provided via `<ng-content>`. Its primary responsibility is to abstract the image loading mechanism, ensuring that the correct image source is available when the component renders.

This component acts as a presentation layer element within the application's UI structure. It relies on the `PictureCache` service, located at [app/components/home/picture.service.md](/app/components/home/picture-cache.md), to handle the actual retrieval logic. It integrates the fetching mechanism provided by the parent component via the `fetch` input, fitting into the broader data presentation flow managed by components like [app/components/home/home.md](/app/components/home/home.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `Picture` | Class | A component that displays an image based on a key and version, managing its loading state. |
| `key` | Input | Required string identifying the picture (e.g., "scene:<id>"). |
| `version` | Input | Optional string representing the version of the picture to load. |
| `fetch` | Input | Required function that returns an Observable of a Blob, used to fetch the image data. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses Angular's `computed` signal to derive the `url` based on the provided `version` and the `PictureCache`'s stored URLs. An `effect` is used in the constructor to react to changes in `key`, `version`, and `fetch`. If a `version` is present, the effect triggers the `PictureCache.load` method, passing the necessary parameters to initiate the asynchronous loading process.
- **Side Effects:** Interacts with the external state managed by `PictureCache` (which handles network/caching operations).
- **Error Handling:** The component relies on the `PictureCache` service to handle loading errors; no explicit local exception handling is present in this component.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `rxjs`
- **Internal:** [app/components/home/picture-cache.service.md](/app/components/home/picture-cache.md)
