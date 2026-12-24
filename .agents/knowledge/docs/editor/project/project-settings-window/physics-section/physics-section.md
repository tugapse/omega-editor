# ProjectPhysicsSection (`editor/project/project-settings-window/physics-section/physics-section.ts`)

This component manages and displays the physics-related settings for a project, specifically gravity vectors and simulation step configurations.

## Look here to
- How do I change the gravity axes displayed based on whether the project is 2D or 3D?
- Where is the logic to update the gravity value for a specific axis?
- How are the simulation steps (`stepsPerSecond` or `maxStepsPerFrame`) updated from user input?
- What are the constraints (limits) applied to the gravity and step settings?

## Not here
- The definition of physics limits: found in [runtime/physics-settings.md](/runtime/physics-settings.md).
- The service managing project settings state: found in [editor/project/project-settings-window/project-settings.service.md](/editor/project/project-settings-window/project-settings.service.md).
- Internationalization strings: managed via [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initializing Physics Section
1. The `ProjectPhysicsSection` component is instantiated, injecting `ProjectSettingsService` and accessing `PHYSICS_LIMITS`.
2. The `axes()` method determines the visible gravity axes ('X', 'Y' or 'X', 'Y', 'Z') by calling `this.project.is2D()`.

### Setting Gravity
1. `setGravity` is called with an axis index and an event.
2. It retrieves the current gravity settings, creates a mutable copy, and uses `NumberInput.read` to parse the new value against `PHYSICS_LIMITS.gravity`.
3. The component calls `this.change({ gravity })` to persist the updated gravity.

### Setting Simulation Steps
1. `setSteps` is called with a key ('stepsPerSecond' or 'maxStepsPerFrame') and an event.
2. It uses `NumberInput.read` to parse the new value against the corresponding `PHYSICS_LIMITS` entry.
3. The component calls `this.change({ [key]: newValue })` to persist the updated step setting.

## Changing it
### Modifying Gravity Axis Logic
1. Update the logic within `protected axes()` to change the condition or return values based on project state.
2. Ensure the consuming template (`physics-section.html`) correctly handles the returned array structure.

### Adjusting Gravity Limits
1. Modify the `PHYSICS_LIMITS` object in [runtime/physics-settings.ts](/runtime/physics-settings.md) to change the allowed range for gravity.
2. Verify that `NumberInput.read` correctly uses the new limits when called from `setGravity`.

## Contracts & pitfalls
- The `project` service must expose a reliable `is2D()` method for `axes()` to function correctly.
- `NumberInput.read` must correctly handle the input event and return a valid number within the bounds defined in `PHYSICS_LIMITS`.
- The `change` method relies on `this.project.change` correctly merging the partial update into the existing `physics` object state.

## Configuration
No configuration.
