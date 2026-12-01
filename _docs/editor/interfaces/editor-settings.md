## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EditorSettings** | [src/editor/interfaces/editor-settings.ts](/src/editor/interfaces/editor-settings.ts) |

This component defines the configuration structure for the editor environment, encompassing settings for the viewport camera, workspace layout, and rendering quality overrides. Its primary responsibility is to centralize and manage all user-configurable aspects of the editor's behavior, allowing for persistent state management across sessions.

This class acts as the primary data model for editor configuration, inheriting from `JsonSerializable` to facilitate serialization and deserialization. It integrates settings from various sub-components, such as `ViewportCameraSettings`, and provides mechanisms to handle data migration and cleaning when loading settings from a stored JSON object, ensuring compatibility across different engine versions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ViewportCameraSettings` | Interface | Defines parameters controlling the camera's perspective, movement speed, and rotation sensitivity within the editor viewport. |
| `DEFAULT_VIEWPORT_CAMERA` | Constant | A predefined, default instance of `ViewportCameraSettings` used as a baseline for camera configuration. |
| `EditorSettings` | Class | The main configuration container class, managing viewport, workspace, and preview settings. |
| `EditorSettings.constructor()` | Method | Initializes `EditorSettings`, setting default colors for various UI elements like grid and bounding boxes. |
| `EditorSettings.toJsonObject()` | Method | Serializes the current `EditorSettings` instance into a `JsonSerializedData` object, applying cleaning to the `preview` settings. |
| `EditorSettings.fromJson()` | Method | Deserializes a `JsonSerializedData` object into the `EditorSettings` instance, handling automatic deserialization and applying quality migration logic. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `EditorSettings` class manages state by composing smaller settings objects (`viewportCamera`, `workspace`, `viewport`). The `fromJson` method is crucial, as it selectively deserializes properties and uses `migrateViewportQuality` to ensure that older configuration structures are correctly mapped to the current `QualityOverrides` model.
- **Side Effects:** None. The class is purely a data model and serialization handler.
- **Error Handling:** The `fromJson` method includes logic to handle missing or malformed `preview` data by falling back to `migrateViewportQuality(viewportQuality)` if the provided preview object is not valid.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** [omega-game-engine](/omega-game-engine.md), [@editor/quality/quality-model](/src/editor/quality/quality-model.ts)