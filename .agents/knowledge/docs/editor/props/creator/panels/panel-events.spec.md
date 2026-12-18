# Panel Events Spec (`editor/props/creator/panels/panel-events.spec.ts`)

This file contains end-to-end tests verifying how the various panels within the Prop Creator interact with native DOM events to update the component's state.

## Look here to
- verify how the `Host` component updates its `recipe` when the `editor-prop-tree-panel` emits a change.
- test the behavior of the `editor-prop-source-panel` when a generator selection changes.
- confirm that texture changes in `editor-prop-textures-panel` correctly update the `material` signal.
- check if clearing texture slots in `editor-prop-textures-panel` removes corresponding parts from the material.

## Not here
- The definition or implementation of `TreeRecipe` or `PropMaterial` ([editor/props/prop-types.md]).
- The logic for generating parts from a recipe ([editor/props/generators/tree-generator.md]).
- The definition of the API endpoint base URL ([app/api/api-url.token.md]).

## How it works
### Testing Panel Interactions
1. `TestBed.configureTestingModule` sets up the testing environment, providing HTTP mocks and the `API_URL`.
2. `TestBed.createComponent(Host)` instantiates the `Host` component, which renders the panels.
3. `fixture.detectChanges()` renders the initial state.
4. The `use` helper function simulates user interaction by setting the input value and dispatching both 'input' and 'change' events on the target element.
5. Assertions verify the resulting state of `fixture.componentInstance` (e.g., checking `recipe()` or `material()`).

## Changing it
### Modifying Panel Event Handling
1. Identify the specific panel component (e.g., `editor-prop-tree-panel`) whose event needs modification.
2. Update the template binding in `Host` to reflect the new event handling logic (e.g., changing `(changed)="patch($event)"`).
3. Update the corresponding test case in this file to assert the expected outcome of the new event handling.

## Contracts & pitfalls
- The `use` function assumes that both 'input' and 'change' events should bubble for all tested controls.
- The `Host` component relies on `DEFAULT_TREE_RECIPE` being the initial state for `recipe()`.
- The test for texture clearing assumes the presence of a `.slot-clear` button within the `editor-prop-textures-panel`.

## Configuration
No configuration.
