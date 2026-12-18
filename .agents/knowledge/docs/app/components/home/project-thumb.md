# ProjectThumb (`src/app/components/home/project-thumb.ts`)

This component renders a visual thumbnail representation for a given project, displaying either a fetched image or the project's initials on a colored background.

## Look here to
- How to change the visual styling (size, aspect ratio) of the thumbnail based on the `size` input.
- Where to modify the logic that determines the color hue based on the project ID.
- How to trigger the fetching of a project's thumbnail image.
- What data structure (`ProjectResponse`) is required for this component to function.

## Not here
- The core logic for calculating initials: handled by `ProjectCard.initials`.
- The service responsible for fetching thumbnails: `ProjectService`.
- The definition of the `ProjectResponse` model: located in `../../api/models/omega-api.models`.

## How it works
### Rendering the Thumbnail
1. The component receives a `project` object via the `project` input.
2. It calculates the `hue` using `ProjectCard.hue(this.project().id)` and the `initials` using `ProjectCard.initials(this.project().name)`.
3. It renders an `<app-picture>` component, passing the calculated `hue`, the project's ID as a key, the thumbnail's `updatedAt` as the version, and a function reference to `fetch` as the fetch handler.
4. If the thumbnail is not available, the `<span>` element inside the template displays the calculated initials.

### Fetching the Thumbnail
1. The `fetch` function is called, which executes `this.projects.getThumbnail(this.project().id)` via the injected `ProjectService`.

## Changing it
### Adjusting Thumbnail Size Behavior
1. Modify the `size` input type or default value in `ProjectThumb`.
2. Adjust the CSS rules within the component's styles block that target `:host(.small)` or `:host(.tiny)` to change dimensions or aspect ratios.

### Changing Color Calculation
1. Modify the `hue` computed property to use a different calculation logic or source.
2. Ensure that `ProjectCard.hue` (which is external) is updated if the hue logic changes.

## Contracts & pitfalls
- The `project` input must always be provided (`input.required`).
- The component relies on `ProjectCard.hue` and `ProjectCard.initials` to correctly derive visual properties from the `ProjectResponse`.
- The `fetch` function relies on `ProjectService.getThumbnail` successfully returning a promise that resolves the image data.
- The CSS styling uses `::ng-deep` which should be noted for potential encapsulation issues.

## Configuration
No configuration.
