# EmbeddedPage (`editor/shell/embedded-page/embedded-page.ts`)

This component renders a specific external URL within an iframe inside the editor shell, managing its loading state and pointer events.

## Look here to
- How to pass a specific URL and title to the embedded page component?
- Where is the iframe element referenced for setting the source?
- How to track if the user is currently dragging the embedded page element?
- What triggers the loading of the external page content?

## Not here
- The definition of `PageRequest` is local to this file.
- Internationalization strings are managed by the scoped utility ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Initializing the Embedded Page
1. The `EmbeddedPage` component receives a `PageRequest` (containing `url`) and a `title` via inputs.
2. An `effect` hook monitors the `page()` input, and when it changes, it sets the `src` attribute of the internal `frame` element to `this.page().url`.
3. Event listeners are attached to `window` for `pointerdown`, `pointerup`, and `pointercancel` to manage the `dragging` signal, using an `AbortController` for cleanup.

## Changing it
### Changing the URL Source
1. Update the `PageRequest` object passed to the `EmbeddedPage` component via its `page` input.
2. The `effect` hook automatically handles updating the `src` of the iframe element based on the new `page().url`.

### Modifying Drag Detection Behavior
1. Modify the event listeners attached in the `constructor` to change how `this.dragging` is set during `pointerdown`, `pointerup`, or `pointercancel`.
2. Ensure the `DestroyRef` cleanup logic remains to prevent memory leaks when the component is destroyed.

## Contracts & pitfalls
- The `page` input must be provided (`input.required<PageRequest>()`); otherwise, the iframe source will not be set correctly.
- The `frame` element must have the template reference variable `frame` attached to it, as it is accessed via `viewChild.required<ElementRef<HTMLIFrameElement>>('frame')`.
- The `effect` relies on the `page()` input changing to trigger the `src` update.
- The pointer event listeners are set up to capture events globally on `window`.

## Configuration
No configuration.
