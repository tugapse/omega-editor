## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorSettings | [editor/interfaces/editor-settings.ts](/editor/interfaces/editor-settings.ts) |

This component defines the configuration structure for the editor itself, encompassing settings for the viewport camera, UI layout, and rendering colors. Its primary responsibility is to hold and manage all persistent and transient configuration data that dictates how the editor environment appears and behaves during development.

It serves as the central configuration object for the editor application. It integrates with the broader application architecture by providing the state necessary for rendering the UI and controlling the editor's internal simulation view, relying on utilities like [editor/quality/quality-model.ts](/editor/quality/quality-model.md) for quality overrides.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ViewportCameraSettings` | Interface | Defines parameters controlling the editor's camera, including field of view, movement speeds, and damping factors. |
| `DEFAULT_VIEWPORT_CAMERA` | Constant | A default instance of `ViewportCameraSettings` used as a baseline for camera configuration. |
| `EditorSettings` | Class | The main configuration class, inheriting from `JsonSerializable`, managing all editor-wide settings. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `EditorSettings` class implements serialization and deserialization logic. `toJsonObject` ensures that the `preview` quality overrides are cleaned before serialization. `fromJson` handles loading settings, specifically migrating viewport quality if a `viewportQuality` field is present instead of a `preview` object.
- **Side Effects:** None. The class manages in-memory state and serialization logic.
- **Error Handling:** The `fromJson` method uses `migrateViewportQuality` as a fallback mechanism when the `preview` object is not present or not an object, ensuring a valid quality state is maintained.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** [editor/quality/quality-model.ts](/editor/quality/quality-model.ts)
