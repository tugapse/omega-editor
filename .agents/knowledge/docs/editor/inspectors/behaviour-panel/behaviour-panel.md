# BehaviourPanel (`src/editor/inspectors/behaviour-panel/behaviour-panel.ts`)

This component renders the inspector panel for an `EntityBehaviour`, providing controls to view, toggle, and remove the behaviour within the editor context.

## Look here to
- How to trigger the removal of a behaviour from the scene?
- Where is the logic for notifying the editor that the scene has changed after a behaviour is removed?
- What inputs are required to initialize the `BehaviourPanel` component?
- How is the panel's state managed regarding being open or closed?

## Not here
- The definition or structure of `EntityBehaviour`: defined in `omega-game-engine`.
- The implementation of the confirmation dialog: handled by `app/services/confirmation.service.md`.
- The logic for ordering behaviours: managed by `editor/scene/entities/behaviour-order.service.md`.

## How it works
### Removing a Behaviour
1. The `remove()` method is called, initiating a confirmation dialog via `this.confirmation.confirm()`.
2. If the user confirms (`ok` is true), the behaviour is removed from its parent using `this.behaviour.parent?.removeBehaviour(this.behaviour)`.
3. Following removal, the editor's scene update event is emitted via `this.editor.onSceneUpdated.emit(this.editor.scene)`.

## Changing it
### Modifying the removal confirmation message
1. Update the translation keys used in `remove()`: `tr('button.remove')` and `tr('question.remove', { name: this.heading })` within `src/editor/inspectors/behaviour-panel/behaviour-panel.ts`.
2. Ensure the corresponding strings are updated in the localization files managed by `i18n/i18n.md`.

## Contracts & pitfalls
- The `behaviour` input must be provided and must be an instance of `EntityBehaviour`.
- The `heading` input must be provided and is used in the removal confirmation message.
- The `remove()` method relies on `this.behaviour.parent` existing to call `removeBehaviour`.
- The component uses `ChangeDetectionStrategy.Eager`, meaning state changes are immediately reflected.

## Configuration
No configuration.
