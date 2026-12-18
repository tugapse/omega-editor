# EngineLogger (`src/engine/engine-logger.ts`)

This file provides a singleton utility class for managing, storing, and outputting structured log messages across the engine at different severity levels.

## Look here to
- How to retrieve the current list of all stored log entries?
- Where is the maximum number of stored logs (`maxLogs`) configured?
- How to ensure log messages are sanitized before storage, especially stack traces?
- How to trigger a full log clear operation?
- What is the flow when logging an `Error` object versus a standard string?

## Not here
- The primary application entry point: see [main.md](/main.md).
- Specific module logic that might generate logs: check other components.

## How it works
### Retrieving the Singleton Instance
1. Call `EngineLogger.getInstance()` to ensure the single instance is created or retrieved.
2. The instance is returned for subsequent operations.

### Logging a Message (log, debug, error)
1. Call the appropriate static method (`log`, `debug`, or `error`) with the message and optional parameters.
2. The method calls `EngineLogger.getInstance()` to get the instance.
3. The instance calls `instance.store()` with the level, message, and parameters.
4. The message is simultaneously outputted to the console using `console.log`, `console.debug`, or `console.error`.

### Storing a Log Entry
1. `store()` receives the level, message, and parameters.
2. Each parameter is processed: if it's an `Error`, its message and sanitized stack are used; if it's a string containing "at ", it is sanitized; otherwise, it is stringified or converted to a string.
3. A new log object (containing level, message, and timestamp) is pushed to `this.logs`.
4. If `this.logs.length` exceeds `this.maxLogs` (1000), the oldest entry is removed using `this.logs.shift()`.

## Changing it
### Adjusting Log Retention Limit
1. Modify the `maxLogs` private field within `EngineLogger`.
2. No other files need modification as this is an internal configuration of the logger.

### Changing Console Output Behavior
1. Modify the `console.log`, `console.debug`, or `console.error` calls within the public logging methods (`log`, `debug`, `error`).
2. This change affects how the message appears externally but not the internal storage mechanism.

## Contracts & pitfalls
- The `EngineLogger` must always be accessed via `EngineLogger.getInstance()` to guarantee singleton behavior.
- Log messages are truncated by discarding the oldest entry when `maxLogs` (1000) is exceeded.
- When logging an `Error` object, the stack trace is automatically sanitized by removing parenthetical content via `EngineLogger.sanitizeStack`.
- If a raw stack string is passed as a parameter, it is also passed through `EngineLogger.sanitizeStack`.

## Configuration
No configuration.
