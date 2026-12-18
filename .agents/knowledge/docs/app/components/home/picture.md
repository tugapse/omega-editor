# Picture (`src/app/components/home/picture.ts`)

This component is responsible for displaying an image either from a provided URL or rendering custom content, managing the fetching and caching of picture data based on a unique key and version.

## Look here to
- How to change the image display logic when `url()` is undefined?
- Where is the logic to trigger fetching the picture data when inputs change?
- How to modify the caching mechanism used by `PictureCache`?
- What are the required inputs (`key`, `version`, `fetch`) for this component to function?

## Not here
- The definition of the caching service itself: `PictureCache` ([../../services/picture-cache.service.md]).
- The specific implementation of the data fetching observable: provided via the `fetch` input.

## How it works
### Initializing Picture Display
1. The component renders an `<img>` tag if `url()` resolves to a string (`src`).
2. If `url()` is falsy, it renders the content provided via `<ng-content>`.

### Data Loading Flow
1. The `constructor` initializes an `effect` that monitors changes to `key()`, `version()`, and `fetch()`.
2. If `version()` has a value, the effect calls `this.cache.load(key, version, fetch)` within an `untracked` block to initiate data loading into the cache.
3. The `url` computed property checks if `version()` is present; if so, it retrieves the URL from `this.cache.urls().get(this.key())`.

## Changing it
### Modifying the Image Display Logic
1. Adjust the template logic within the `@Component` decorator to change the fallback rendering when `url()` is not available.
2. If the fallback needs to use specific content, ensure the component consuming `app-picture` provides content via `<ng-content>`.

### Changing the Data Loading Trigger
1. Modify the `effect` block in the `constructor` to change the conditions under which `this.cache.load` is called (e.g., adding checks for other inputs).
2. Ensure that the `key`, `version`, and `fetch` inputs are correctly wired up by the parent component.

## Contracts & pitfalls
- The `key` input must be provided (`input.required<string>()`) to identify the picture.
- The `fetch` input must be a function returning an `Observable<Blob>` and must be provided.
- The `effect` relies on `version()` being truthy to trigger the cache loading sequence.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning changes must be driven by input changes or observable emissions.

## Configuration
No configuration.
