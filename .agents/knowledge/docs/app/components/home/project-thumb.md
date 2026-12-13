# ProjectThumb (`src/app/components/home/project-thumb.ts`)

This component renders a visual thumbnail representation for a project, displaying either a saved picture or the project's initials on a colored background.

## Look here to
- change the aspect ratio or size of the project thumbnail using the `size` input
- modify how the background color hue is calculated for a project ID
- change the logic for fetching the project thumbnail image
- update the visual styling (CSS) of the thumbnail component
- alter how the initials are derived from the project name

## Not here
- The definition of `ProjectResponse` is in `../../api/models/omega-api.models`.
- The `ProjectService` methods, like `getThumbnail`, are defined in `../../api/services/project.service`.
- The helper functions `projectHue` and `projectInitials` are located in `./home-utils`.

## How it works
### Rendering the Thumbnail
1. The component receives a required `project` object via an input.
2. It calculates the `hue` using `projectHue(this.project().id)`.
3. It calculates the `initials` using `projectInitials(this.project().name)`.
4. It determines the image fetching mechanism via the `fetch` function, which calls `this.projects.getThumbnail(this.project().id)`.
5. The template renders an `<app-picture>` component, passing the calculated `hue`, the `fetch` function, and the `project().id` as a key.
6. The component applies styling based on the `size` input ('normal', 'small', or 'tiny').

## Changing it
### Adjusting Thumbnail Size
1. Modify the `size` input type or default value in `ProjectThumb`.
2. Update the CSS rules within the component's `styles` block to reflect new size constraints (e.g., adding a `.medium` class).
3. Ensure any consuming components correctly pass the new size string to the `size` input.

### Changing Thumbnail Image Fetching
1. Modify the `fetch` property definition in `ProjectThumb` to call a different method on `this.projects`.
2. If the new method requires different parameters, update the `ProjectResponse` structure or the call signature.
3. Verify that the `<app-picture>` component correctly handles the return type from the new fetch mechanism.

## Contracts & pitfalls
- The `project` input must always be provided, as it is marked as required.
- The component relies on `projectHue` and `projectInitials` returning stable values based on the project ID/name.
- The `fetch` function must return a function compatible with the `<app-picture>` component's expectation for image fetching.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning changes must be triggered by input changes or observable emissions.

## Configuration
No configuration.
