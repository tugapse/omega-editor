# VariantList (`editor/inspectors/particle-inspector/variant-list/variant-list.ts`)

This component is responsible for displaying and managing the list of `ParticleVariant` models associated with a particle system inspector.

## Look here to
- How to add a new particle variant to the list.
- Where to modify the mesh assigned to a specific particle variant.
- How to change the weight value of a particle variant using the input field.
- What triggers a scene update when a variant is added, removed, or modified.

## Not here
- The definition of `ParticleVariant`: defined in `omega-game-engine`.
- The core editing logic or scene state management: handled by `EditorService` ([editor/core/editor.service.md]).
- Internationalization strings: managed by `scoped` from `i18n/i18n.md`.

## How it works
### Rendering the Variant List
1. The component receives the list of variants via the required `variants` input.
2. The component renders its template (`./variant-list.html`) using the provided variants.
3. User interaction triggers methods like `add()`, `remove(index)`, `setMesh(variant, mesh)`, or `setWeight(variant, input)`.
4. After any modification, `this.editor.sceneEdited.emit()` is called to notify the editor of a scene change.

## Changing it
### Modifying Variant Weight Parsing
1. Update the logic within `protected setWeight(variant: ParticleVariant, input: HTMLInputElement)` if `SettingFields.parse` needs different behavior.
2. Ensure that the corresponding HTML input element correctly binds to the weight value in `variant-list.html`.

## Contracts & pitfalls
- The `variants` input must always be provided (`input.required<ParticleVariant[]>`).
- Calling `add()` or `remove()` modifies the input array directly; this side effect must be expected by the caller.
- Changes to any variant property (`mesh` or `weight`) must be followed by calling `this.editor.sceneEdited.emit()` to persist the change.

## Configuration
No configuration.
