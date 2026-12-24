# BehaviourPanel (`editor/inspectors/behaviour-panel/behaviour-panel.ts`)

This component renders the inspector panel for a specific entity behaviour, providing controls to toggle or remove the behaviour from the entity.

## Look here to
- How to trigger the removal of an `EntityBehaviour` instance from its parent entity.
- Where to access the `EntityBehaviour` object being inspected via `@Input`.
- How to notify the editor scene of an update after a behaviour is removed.
- What the required inputs for `BehaviourPanel` are (`behaviour` and `heading`).

## Not here
- The definition or logic for `EntityBehaviour` itself (defined in `omega-game-engine`).
- The implementation of the confirmation dialog (handled by `ConfirmationService` ([app/services/confirmation.service.md])).
- The logic for toggling the behaviour (handled by `InpectorTogglePanel` ([editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md])).
- The core scene management logic (handled by `EditorService` ([editor/core/editor.service.ts])).

## How it works
### Removing a Behaviour
1. The user calls the `remove()` method, which initiates a confirmation dialog via `this.confirmation.confirm()`.
2. If the user confirms (`ok` is true), the behaviour is removed from its parent entity using `this.behaviour.parent?.removeBehaviour(this.behaviour)`.
3. Following successful removal, the editor scene is notified of the change by emitting `this.editor.onSceneUpdated.emit(this.editor.scene)`.

## Changing it
### Modifying the removal confirmation message
1. Update the translation keys used in `remove()`: `tr('button.remove')` and `tr('question.remove', { name: this.heading })` within `BehaviourPanel`.
2. Ensure the corresponding strings are updated in the localization files managed by `i18n/i18n.ts`.

## Contracts & pitfalls
- The `behaviour` input must be provided and must have a `parent` property if removal is intended.
- The `remove()` method relies on the `ConfirmationService` to execute the removal logic; if confirmation fails, the behaviour remains attached.
- The component relies on `EditorService` to correctly emit `onSceneUpdated` after modification.

## Configuration
No configuration.
