# CubemapView (`editor/cubemap/view/cubemap-view.ts`)

This component renders an interactive cubemap view, allowing the user to look around by dragging the mouse, and displays side names and associated images.

## Look here to
- How to change the rendering size or perspective of the cubemap view?
- Where is the logic to change the viewing direction (yaw/pitch) when dragging?
- How do I pass in the image sources for each cubemap side?
- How is the side currently facing determined based on the viewing angle?

## Not here
- The definition of cubemap sides and their associated transforms: defined in `omega-game-engine` and `./cube-placement`.
- The translation of side names: handled by `../cubemap.i18n`.

## How it works
### Initializing the View
1. The component initializes with fixed constants `SIZE` (600) and `PERSPECTIVE` (190).
2. It pre-calculates an array of `sides` using `CUBEMAP_SIDES` and `sideTransform` from `./cube-placement`.
3. It initializes the viewing state using a signal `look` to `{ yaw: 0, pitch: 0 }`.
4. The computed signal `turned` calculates the view transform using `lookTransform` based on the current `look` signal.
5. The computed signal `ahead` determines the name of the side facing the current view direction using `sideTowards` and `lookDirection`.

### User Interaction Flow (Looking Around)
1. The `press` method captures the pointer event, setting `this.held` to track the pointer ID and initial coordinates.
2. The `move` method checks if the current event pointer matches the held pointer. If so, it calculates the delta (`dx`, `dy`) and updates the `look` signal, adjusting yaw by `dx * 0.3` and pitch by `dy * 0.3` (clamped between -90 and 90).
3. The `release` method sets `this.held` to null, ending the interaction.

### Programmatic Rotation
1. Calling `lookAt(id: CubemapSide)` updates the `look` signal by calling `lookAtSide` with the specified side ID.

## Changing it
### Adjusting View Dimensions
1. Modify the `SIZE` or `PERSPECTIVE` constants at the top of the file.
2. If changing these constants affects how `sideTransform` is called, ensure the logic in `./cube-placement` is compatible or update it there.

### Implementing a New Rotation Mechanism
1. If a new way to set the view is needed, implement a new method that calls `this.look.set(...)` or uses `this.look.update(...)` to modify the `look` signal.
2. Ensure the new method respects the clamping logic present in `move` if it modifies pitch.

## Contracts & pitfalls
- The `pictures` input must be provided, as it is marked as `input.required`.
- Mouse dragging relies on `PointerEvent` and specific pointer ID tracking (`this.held`). If pointer events are not fully supported or behave unexpectedly, the rotation will fail.
- Pitch is strictly clamped between -90 and 90 degrees within the `move` method.
- The `lookAt` method assumes that `CUBEMAP_SIDES.find((s) => s.id === id)!` will always succeed for the provided `id`.

## Configuration
No configuration.
