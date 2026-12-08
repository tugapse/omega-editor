## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| OmegaLoggerPanelComponent | /editor/components/problems-panel/problems-panel.ts |

This component is responsible for displaying and managing a real-time log panel within the editor interface. It subscribes to log events provided by the logging engine, allowing users to view, filter, and interact with recorded messages. Its primary function is to provide immediate feedback on system operations and errors during development or execution.

This component functions as a dedicated UI service within the application's presentation layer. It utilizes the logging functionality exposed by [EngineLogger](/engine/logger.md) to populate its state, and it exposes several methods to control the display, such as filtering logs by level or clearing the entire log history.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `OmegaLoggerPanelComponent` | Class | Manages the state and rendering of the log panel. Implements `OnInit` and `OnDestroy`. |
| `filteredLogs` | Getter | Returns the array of logs, optionally filtered based on the `selectedLevel`. |
| `clearLogs()` | Method | Clears all stored logs via [EngineLogger](/engine/logger.md) and resets the component's internal state. |
| `toggleExpand(index: number)` | Method | Toggles the expanded state for a specific log entry index. |
| `hasStackTrace(message: string)` | Method | Checks if a given log message string contains a stack trace signature. |
| `getLogSummary(message: string)` | Method | Extracts the summary portion of a log message, stopping before the stack trace. |
| `getStackTrace(message: string)` | Method | Extracts the full stack trace portion from a log message. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by calling `refreshLogs()` and sets up a recurring interval (250ms) to continuously poll for new logs from `EngineLogger.getLogs()`. It maintains an internal set, `expandedIndices`, to track which log entries are expanded. Filtering logic is applied dynamically via the `filteredLogs` getter based on `selectedLevel`.
- **Side Effects:** The component actively interacts with the external state managed by `EngineLogger` by calling `EngineLogger.getLogs()` and `EngineLogger.clear()`. It also uses `setInterval` to create a recurring background task.
- **Error Handling:** No explicit exception handling is implemented within the component logic; reliance is placed on the underlying `EngineLogger` for error management.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common`
- **Internal:** [EngineLogger](/engine/logger.md)
