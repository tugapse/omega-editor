## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EngineLogger | [engine/logger.ts](/engine/logger.ts) |

This component provides a centralized, singleton logging mechanism for the application. Its primary responsibility is to capture, format, and manage application events, including standard messages, debug traces, and errors, ensuring that logs are stored internally up to a configured limit. It abstracts the logging process, allowing other parts of the system to record events without needing to know the underlying storage or output mechanism.

EngineLogger functions as a core utility service within the application architecture. It acts as a facade over the internal log storage, providing static access points for logging calls. While it interacts with the standard console output, its primary architectural role is to provide a persistent, manageable log history accessible via [EngineLogger.getLogs](/engine/logger.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `log(message: string, ...optionalParams: unknown[])` | Function | Logs a general message. Internally stores the log and outputs to console. |
| `debug(message: string, ...optionalParams: unknown[])` | Function | Logs a debug message. Internally stores the log and outputs to console. |
| `error(message: string, ...optionalParams: unknown[])` | Function | Logs an error message. Internally stores the log and outputs to console. |
| `getLogs()` | Function | Returns the current array of stored log entries. |
| `clear()` | Function | Resets the internal log history to an empty array. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The class implements the Singleton pattern via `getInstance()`. Log entries are stored in an internal array (`this.logs`) with a maximum capacity (`this.maxLogs`). When a log is stored, parameters are processed: Errors are converted to a message/stack trace format, and objects are stringified. If the log count exceeds the maximum, the oldest entry is removed (`this.logs.shift()`).
- **Side Effects:** Interacts with the standard output streams (`console.log`, `console.debug`, `console.error`) and mutates the internal state (`this.logs`).
- **Error Handling:** Errors passed as optional parameters are caught and their stack traces are processed and sanitized before being stored.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** [EngineLogger](/engine/logger.md)
