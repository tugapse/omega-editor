## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EditorSettings** | [src/editor/interfaces/editor-settings.ts](/src/editor/interfaces/editor-settings.ts) |

This component defines the complete configuration structure for the editor environment, encompassing settings for the viewport camera, workspace layout, and rendering quality overrides. Its primary responsibility is to serve as the centralized, serializable data model for persistent editor preferences, allowing the application to maintain a consistent user experience across sessions.

It functions as a core data model within the editor's configuration layer. By extending `JsonSerializable`, it ensures that the settings can be reliably persisted to and loaded from storage. It integrates with other configuration aspects, such as the specific camera parameters defined in `ViewportCameraSettings`, and handles the migration and cleaning of quality settings upon deserialization.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ViewportCameraSettings` | Interface | Defines parameters controlling the editor's camera behavior, including field of view, movement speeds, and input sensitivity. |
| `DEFAULT_VIEWPORT_CAMERA` | Constant | A predefined, default instance of `ViewportCameraSettings` used to initialize the camera settings within `EditorSettings`. |
| `EditorSettings` | Class | The main configuration class that holds all editor settings, implements serialization logic, and manages default values. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `EditorSettings` class manages state via `toJsonObject` and `fromJson`. `toJsonObject` serializes the settings, applying a cleaning function (`clean`) to the `preview` overrides. `fromJson` deserializes data, automatically loading most fields, but specifically handles the `preview` field by either using the provided value or migrating the `viewportQuality` from the source JSON using `migrateViewportQuality`.
- **Side Effects:** None. The class manages in-memory state and serialization/deserialization logic.
- **Error Handling:** The `fromJson` method includes a fallback mechanism for the `preview` field: if `preview` is missing or not an object in the incoming JSON, it calls `migrateViewportQuality(viewportQuality)` to ensure a valid quality structure is present.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** [omega-game-engine](/omega-game-engine.md), [@editor/quality/quality-model](/src/editor/quality/quality-model.ts)