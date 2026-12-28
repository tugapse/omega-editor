# InputSettingsState (`src/editor/project/input-settings/input-settings-state.ts`)

This class manages the reactive state of the project's input configuration, allowing UI components to read and update the settings.

## Look here to
- How to read the current input configuration for the project?
- Where should I call to update the project's input settings?
- How do I check if the input configuration has actually changed before saving?

## Not here
- The definition of `InputMapConfig` itself (it comes from `omega-game-engine`).
- The implementation details of saving changes to the project (handled by `ProjectSettingsService`).

## How it works
### Reading the current input configuration
1. The `config` computed property reads the current input map from the injected `ProjectSettingsService` via `this.project.settings().input`.

### Setting the input configuration
1. The `set(next: InputMapConfig)` method is called with the desired new configuration.
2. It checks if `next` is strictly equal to the current configuration (`this.config()`). If they are equal, it returns `false` (no change).
3. If they differ, it calls `this.project.change({ input: next })` to persist the change.
4. It returns `true` to indicate a change occurred.

## Changing it
### Modifying how changes are persisted
1. Modify the logic within `set(next: InputMapConfig)` in `src/editor/project/input-settings/input-settings-state.ts`.
2. If the change needs to trigger side effects beyond just calling `this.project.change`, the `ProjectSettingsService` might need modification as well.

## Contracts & pitfalls
- The `set` method relies on strict equality (`===`) between the incoming `next` configuration and the current state (`this.config()`) to determine if a save operation is necessary.
- Changes are propagated via `ProjectSettingsService`, so external components relying on this state must observe the service's output.

## Configuration
No configuration.
