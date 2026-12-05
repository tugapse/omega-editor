## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EntityInspector | [editor/inspectors/entity-inspector/entity-inspector.ts](/editor/inspectors/entity-inspector/entity-inspector.ts) |

This component is responsible for providing a comprehensive, interactive inspection panel for `SceneEntity` objects within the editor environment. Its primary function is to expose all relevant properties and behaviors of a selected entity, allowing developers to view, modify, and manipulate its state directly within the editor UI. It handles complex interactions such as prefab linking, property validation, and dynamic behavior attachment.

Architecturally, `EntityInspector` inherits from `ObjectInspector` and acts as the primary controller for entity data visualization. It integrates various specialized inspectors (like `BehaviourInspector`, `TerrainInspector`, and `PhysicsInspector`) to handle different types of entity data. It relies heavily on services like [EditorStateService](/editor/services/editor-state.service.md) and [AssetsExplorerService](/editor/components/asset-explorer/assets-explorer.service.md) to manage state and asset navigation.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EntityInspector` | Class | Extends `ObjectInspector`. Manages the display and modification of properties for a selected `SceneEntity`. |
| `excludeProperties` | Input | An array of property names that should be hidden from the inspector view. |
| `targetEntity` | Input | The `SceneEntity` instance whose properties are to be inspected. |
| `onDefaultChange` | Method | Throws an error, indicating this method is not implemented for this component. |
| `onNameChanged` | Method | Updates the entity's name property when a name change event occurs. |
| `onTagChanged` | Method | Updates the entity's tag property when a tag change event occurs. |
| `onValueChanged` | Method | Overrides the base method to update entity properties based on user input, triggering canvas resize. |
| `onColorChanged` | Method | Overrides the base method to update entity color properties. |
| `onEnumChange` | Method | Handles changes to enumerated properties, updating the entity and requesting canvas resize. |
| `onDefaultChanged` | Method | Handles changes to default properties, including special logic for setting the main camera. |
| `countOverrides` | Method | Calculates and sets the number of overrides for the current prefab instance root. |
| `showPrefab` | Method | Navigates the Asset Explorer to and selects the prefab file associated with the entity. |
| `selectInstanceRoot` | Method | Emits an event signaling that the entity's instance root has been selected in the scene tree. |
| `revertPrefab` | Method | Asynchronously reverts the entity's changes back to the original prefab state. |
| `applyToPrefab` | Method | Asynchronously applies the entity's current overrides back to the source prefab. |
| `unlinkPrefab` | Method | Removes the entity's link to its prefab root, effectively unlinking it. |
| `onAddBehaviourRequested` | Method | Opens the behavior addition menu near the element that triggered the event. |
| `onBehaviourSelected` | Method | Instantiates and adds a selected behavior to the entity. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component dynamically prepares a list of properties (`objectsToshow`) by iterating over the keys of the target `SceneEntity`. It filters these keys using `isPropertyValid` to exclude private or explicitly excluded properties. Property mapping converts raw entity values into structured `ITargetProperty` objects suitable for display. Prefab linking logic tracks the `instanceRoot` and calculates overrides using [PrefabLinkService](/editor/components/asset-explorer/prefab-link.service.md).
- **Side Effects:** The component interacts with the network/state via injected services: [AssetsExplorerService](/editor/components/asset-explorer/assets-explorer.service.md) (for navigation/selection), [EditorStateService](/editor/services/editor-state.service.md) (for state updates), and [PrefabLinkService](/editor/components/asset-explorer/prefab-link.service.md) (for prefab operations). It also calls `this.editorService.requestCanvasResize()` upon property modification.
- **Error Handling:** The private `run` method wraps asynchronous prefab operations in a try/catch block, notifying the user via the [AssetsExplorerService](/editor/components/asset-explorer/assets-explorer.service.md) if an error occurs during prefab manipulation.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine` (for `Camera`, `SceneEntity`, etc.), `@angular/core`
- **Internal:** [AssetsExplorerService](/editor/components/asset-explorer/assets-explorer.service.md), [PrefabLinkService](/editor/components/asset-explorer/prefab-link.service.md), [EditorStateService](/editor/services/editor-state.service.md), [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [ObjectInspector](/editor/inspectors/object-inspector/object-inspector.md), [TransformInspector](/editor/inspectors/transform-inspector/transform-inspector.md), [TextInputInspector](/editor/components/inspector-components/text-input-inspector/text-input-inspector.md), [TerrainInspector](/editor/inspectors/terrain-inspector/terrain-inspector.md), [PhysicsInspector](/editor/inspectors/physics-inspector/physics-inspector.md), [BehaviourInspector](/editor/inspectors/behaviour-inspector/behaviour-inspector.md), [ColorInspector](/editor/inspectors/color-inspector/color-inspector.md), [DefaultInspector](/editor/inspectors/default-inspector/default-inspector.md), [DropdownItem](/app/components/dropdown/dropdown.md), [Icon](/app/components/icon/icon.md), [Toggle](/app/components/toggle/toggle.md), [AddBehaviourMenuComponent](/editor/inspectors/entity-inspector/components/add-behaviour-menu/add-behaviour-menu.md)
