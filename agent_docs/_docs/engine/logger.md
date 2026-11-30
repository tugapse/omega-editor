## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EngineLogger | [src/engine/logger.ts](/src/engine/logger.ts) |

This component implements a thread-safe, singleton logging mechanism designed to capture application events, messages, and errors throughout the system lifecycle. Its primary responsibility is to centralize logging calls (`log`, `debug`, `error`) and manage the storage of these events in an in-memory buffer, ensuring that the application maintains a history of its activities up to a defined limit.

The `EngineLogger` functions as a core utility service within the application architecture. It provides standardized logging interfaces that other modules can consume, abstracting away the underlying storage and output mechanisms. It interacts with the standard console output (`console.log`, `console.debug`, `console.error`) and maintains its internal log state, which can be accessed or cleared via its static methods.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EngineLogger.log(message: string, ...optionalParams: unknown[])` | Static Method | Logs a general message. Stores the event internally and prints it to the standard console output. |
| `EngineLogger.debug(message: string, ...optionalParams: unknown[])` | Static Method | Logs a debug message. Stores the event internally and prints it to the standard console debug stream. |
| `EngineLogger.error(message: string, ...optionalParams: unknown[])` | Static Method | Logs an error message. Stores the event internally and prints it to the standard console error stream. |
| `EngineLogger.getLogs()` | Static Method | Returns the internal array containing all currently stored log entries. |
| `EngineLogger.clear()` | Static Method | Clears the entire internal log buffer, resetting the stored history. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The logger utilizes a Singleton pattern via `getInstance()` to ensure only one instance manages the log state. Messages are processed by the private `store` method, which formats parameters: converting `Error` objects into message/stack traces, sanitizing raw stack strings, and stringifying objects. Logs are capped at `maxLogs` (1000), with the oldest entry being removed (`shift()`) when the limit is exceeded.
- **Side Effects:** The code explicitly interacts with the external console environment via `console.log`, `console.debug`, and `console.error`. It mutates its internal state (`this.logs`).
- **Error Handling:** The `store` method handles `Error` objects by extracting and sanitizing their stack traces, providing a structured way to record exceptions.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None