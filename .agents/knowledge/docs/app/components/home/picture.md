# Picture (`app/components/home/picture.ts`)

This component displays an image either from a provided URL or renders its content via `<ng-content>` if no URL is available or loading.

## Look here to
- How to trigger the image loading process for a specific picture key and version.
- Where to modify the image display logic when a URL is present versus when it is absent.
- How to change the picture identification key format ("scene:<id>").
- Where to inject and use the `PictureCache` service.

## Not here
- The definition of the `PictureCache` service itself ([../../services/picture-cache.service.md]).
- The implementation details of the `fetch` function provided as an input.

## How it works
### Initializing Picture Loading
1. The component initializes by injecting `PictureCache`.
2. The `constructor` runs an `effect` that monitors `this.key()`, `this.version()`, and `this.fetch()`.
3. If `this.version()` is truthy, the effect calls `this.cache.load(key, version, fetch)` within an `untracked` block to initiate the loading process.
4. The `url` computed property determines the displayed source by checking `this.cache.urls().get(this.key())` only if `this.version()` is set.
5. The template renders an `<img>` tag using `url()` if a URL is available, otherwise it renders `<ng-content>`.

## Changing it
### Modifying the image display fallback
1. Change the template to alter the content rendered when `url()` is undefined.
2. Ensure the `Picture` component is still used with required `key` and `fetch` inputs.

### Changing the caching/loading mechanism
1. Modify the `constructor`'s `effect` logic to change when `this.cache.load` is called (e.g., based on a new input).
2. If changing the loading trigger, ensure the `PictureCache` service ([../../services/picture-cache.service.md]) supports the new trigger condition.

## Contracts & pitfalls
- The `key` input must be provided and must conform to the expected format (e.g., "scene:<id>").
- The `fetch` input must be a function returning an `Observable<Blob>`.
- The component relies on `PictureCache` to manage URL retrieval and loading state; changes to the cache's internal state management will affect this component's display.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning external state changes must trigger Angular change detection for the view to update correctly.

## Configuration
No configuration.
