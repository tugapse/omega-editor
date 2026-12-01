## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EntityInspector** | [src/editor/inspectors/entity-inspector/entity-inspector.ts](/src/editor/inspectors/entity-inspector/entity-inspector.ts) |

This component serves as the primary inspector panel for inspecting and modifying properties of a `SceneEntity` within the editor environment. It aggregates various specialized inspectors—such as `TransformInspector`, `BehaviourInspector`, and `TerrainInspector`—to provide a comprehensive interface for entity configuration. It manages the lifecycle of property display, including filtering properties based on predefined exclusions and handling entity-specific logic like prefab linking and behaviour management.

Architecturally, `EntityInspector` extends `ObjectInspector` and acts as a high-level UI controller within the editor's inspection subsystem. It relies heavily on injected services like [AssetsExplorerService](/src/editor/components/asset-explorer/assets-explorer.service.md) and [EditorStateService](/src/editor/services/editor-state.service.md) to interact with the broader editor state, asset management, and scene structure.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EntityInspector` | Class | Extends `ObjectInspector`. Manages entity property display, behaviour addition, and prefab instance interaction. |
| `onDefaultChange(item: ITargetProperty, value: string | number | boolean | NumberRange | Color)` | Method | Handles changes to default properties on the entity, including special handling for setting the main camera. |
| `onNameChanged(value: any)` | Method | Updates the `name` property of the target entity. |
| `onTagChanged(value: any)` | Method | Updates the `tag` property of the target entity. |
| `onValueChanged(entityProperty: any, value: string | number | boolean)` | Method | Overridden method to handle general property value changes on the entity. |
| `onColorChanged(entityProperty: ITargetObject, value: Color)` | Method | Overridden method to handle color property changes on the entity. |
| `onEnumChange(key: string, menuItem: DropdownItem)` | Method | Handles changes when an entity property is selected from an enumeration dropdown. |
| `onAddBehaviourRequested(event: MouseEvent)` | Method | Opens the behaviour addition menu, calculating menu position and filtering available behaviours. |
| `onBehaviourSelected(behaviour: ClassMetadata)` | Method | Instantiates and adds a selected behaviour to the entity. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component dynamically prepares the list of properties (`objectsToshow`) by iterating over the entity's keys and validating them against `isPropertyValid`. It manages prefab linking by tracking `instanceRoot` and `prefabRoot` to determine if the entity is part of a prefab instance, allowing for operations like `revertPrefab` and `applyToPrefab`. Behaviour addition involves querying `ObjectInstanciator` metadata and filtering out terrain-specific parts.
- **Side Effects:** Interacts heavily with external state: it calls methods on [AssetsExplorerService](/src/editor/components/asset-explorer/assets-explorer.service.md) to navigate and select assets, calls [PrefabLinkService](/src/editor/components/asset-explorer/prefab-link.service.md) to manage prefab overrides, and emits events via `editorService.onSceneUpdated` when behaviours are added.
- **Error Handling:** The private `run` method wraps prefab operations in a try/catch block, notifying the user via `explorer.notify` if an error occurs during prefab manipulation.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `angular/core`, `omega-game-engine`
- **Internal:** [AssetsExplorerService](/src/editor/components/asset-explorer/assets-explorer.service.md), [PrefabLinkService](/src/editor/components/asset-explorer/prefab-link.service.md), [EditorStateService](/src/editor/services/editor-state.service.md), [InpectorTogglePanel](/src/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [TransformInspector](/src/editor/inspectors/transform-inspector/transform-inspector.md), [ObjectInspector](/src/editor/inspectors/object-inspector/object-inspector.md), [BehaviourInspector](/src/editor/inspectors/behaviour-inspector/behaviour-inspector.md), [Toggle](/src/app/components/toggle/toggle.md), [Icon](/src/app/components/icon/icon.md), [AddBehaviourMenuComponent](/src/editor/components/add-behaviour-menu/add-behaviour-menu.md), [DefaultInspector](/src/editor/inspectors/default-inspector/default-inspector.md), [TextInputInspector](/src/editor/components/inspector-components/text-input-inspector/text-input-inspector.md), [TerrainInspector](/src/editor/inspectors/terrain-inspector/terrain-inspector.md), [PhysicsInspector](/src/editor/inspectors/physics-inspector/physics-inspector.md), [CommonModule](/src/app/components/common/common.module.md)