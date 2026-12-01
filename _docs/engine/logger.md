## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EngineLogger** | [src/engine/logger.ts](/src/engine/logger.ts) |

This component implements a thread-safe, singleton logging utility designed to capture and manage application events across different severity levels (debug, error). Its primary responsibility is to centralize log collection, ensuring that messages are consistently formatted, timestamped, and stored internally up to a defined limit.

It functions as a core utility service within the application architecture. By providing static access points like `log`, `debug`, and `error`, it allows other parts of the system—such as controllers or business logic services—to report events without needing direct knowledge of the logging mechanism itself, promoting clean separation of concerns.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EngineLogger.log(message: string, ...optionalParams: unknown[])` | Static Method | Logs a general message. Internally stores the log and outputs it to `console.log`. |
| `EngineLogger.debug(message: string, ...optionalParams: unknown[])` | Static Method | Logs a debug message. Internally stores the log and outputs it to `console.debug`. |
| `EngineLogger.error(message: string, ...optionalParams: unknown[])` | Static Method | Logs an error message. Internally stores the log and outputs it to `console.error`. |
| `EngineLogger.getLogs()` | Static Method | Retrieves the current array of stored log entries. |
| `EngineLogger.clear()` | Static Method | Resets the internal log storage array to empty. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The logger uses the Singleton pattern (`getInstance`) to ensure only one instance manages the log state. Log entries are stored in an array (`this.logs`) with a maximum capacity (`this.maxLogs`). When storing, it processes optional parameters: if an argument is an `Error`, it extracts and sanitizes the stack trace; if it's a string containing "at ", it sanitizes it as a raw stack; otherwise, it stringifies objects or converts primitives to strings.
- **Side Effects:** Interacts with the global `console` object by calling `console.log`, `console.debug`, and `console.error`. It mutates its internal state (`this.logs`) upon every call to `store`.
- **Error Handling:** The `store` method specifically handles `Error` objects passed as optional parameters by extracting and sanitizing their stack traces, preventing raw, potentially verbose stack traces from polluting the log message.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `Date` (for `Date.now()`), `console` (built-in).
- **Internal:** None.