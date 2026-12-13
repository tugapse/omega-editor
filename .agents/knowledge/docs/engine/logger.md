# EngineLogger (`src/engine/logger.ts`)

This file implements a singleton class responsible for centralized logging, capturing messages, and providing access to the stored log history.

## Look here to
- How to log a message at the debug, error, or general level?
- Where is the internal log buffer size (`maxLogs`) configured?
- How to retrieve or clear the collected log entries?
- How to ensure stack traces are cleaned up before storage?

## Not here
- The specific implementation details of `console.log`, `console.debug`, or `console.error` calls.
- The definition of the log structure itself (only the usage is here).

## How it works
### Logging a message
1. A static method (`log`, `debug`, or `error`) is called with a message and optional parameters.
2. The method retrieves the singleton instance via `EngineLogger.getInstance()`.
3. The instance calls `store(level, message, optionalParams)`.
4. `store` formats parameters: Errors are converted to message/stack, strings containing "at " are sanitized, and objects are JSON stringified.
5. A new log entry `{ level, message, timestamp }` is pushed to `this.logs`.
6. If `this.logs.length` exceeds `this.maxLogs`, the oldest entry is removed using `this.logs.shift()`.
7. Simultaneously, the corresponding standard console method (`console.log`, `console.debug`, or `console.error`) is called.

### Retrieving logs
1. `EngineLogger.getLogs()` retrieves the current array of logs from the singleton instance.
2. `EngineLogger.clear()` resets the internal `logs` array to empty.

## Changing it
### Adjusting the maximum log retention
1. Modify the `maxLogs` private field within `EngineLogger`.
2. This change affects the behavior of `store` when the log buffer fills up.

### Customizing stack trace sanitization
1. Modify the logic inside `EngineLogger.sanitizeStack(stack?: string)`.
2. This affects how stack traces are processed when errors or raw stack strings are passed as parameters to `log`, `debug`, or `error`.

## Contracts & pitfalls
- The class enforces a singleton pattern via `getInstance()`; ensure only one instance is ever used across the application lifecycle.
- Log messages are concatenated by joining the primary message and formatted parameters with a space in the `store` method.
- Errors passed as parameters will have their stack trace processed by `sanitizeStack`, which strips content within parentheses `(...)`.
- The log buffer is strictly limited by `maxLogs` (default 1000), and older entries are dropped upon overflow.

## Configuration
No configuration.
