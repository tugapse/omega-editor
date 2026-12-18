# InspectorHeader (`editor/inspectors/controls/inspector-header/inspector-header.ts`)

This component renders the header section of the Inspector panel, displaying context about the selected entity and managing panel state like floating/docked behavior.

## Look here to
- How do I change the default title shown in the inspector window?
- Where do I implement logic to handle the inspector panel closing?
- How can I trigger a canvas resize when the inspector is closed?
- What inputs control whether the inspector panel floats or stays docked?

## Not here
- The logic for managing the overall editor state is in [editor/core/editor.service.md].
- Entity selection state management is handled by [editor/scene/tree/scene-tree.service.md].
- The visual representation of icons is defined in [app/components/icon/icon.md].

## How it works
### Component Initialization
1. The `InspectorHeader` component is instantiated, receiving `EditorService` and `SceneTreeService` via the constructor.
2. It uses the `scoped` function from `i18n/i18n.ts` to access localized strings via the `tr` property.

### Closing the Inspector Panel
1. The `onClose()` method is called.
2. It emits `onEntitySelected` via `sceneTreeService` to deselect the entity.
3. It emits `onEditorSaveStateRequest` via `editorService` to request a save state.
4. A `setTimeout` is used to call `editorService.requestCanvasResize()` after 30ms.

## Changing it
### Changing the default inspector title
1. Modify the `windowTitle` input binding in the template to use a different localized string or hardcoded value.
2. Ensure the `tr` property correctly resolves the new string via `i18n/i18n.ts`.

### Implementing custom closing behavior
1. Override or modify the `onClose()` method within `InspectorHeader`.
2. Ensure that any custom logic respects the sequence: deselect entity $\rightarrow$ request save state $\rightarrow$ trigger canvas resize.

## Contracts & pitfalls
- The `onClose()` method relies on a 30ms delay before calling `requestCanvasResize()`; changing this timing requires awareness of the visual rendering pipeline.
- The component assumes that `EditorService` and `SceneTreeService` are correctly initialized and available upon construction.
- The `entity` input must be a `SceneEntity` or `null` for the component to function as intended.

## Configuration
No configuration.
