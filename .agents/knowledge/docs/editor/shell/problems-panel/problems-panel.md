# OmegaLoggerPanelComponent (`editor/shell/problems-panel/problems-panel.ts`)

This component is responsible for displaying, filtering, and managing the application's log output by polling the `EngineLogger` for updates.

## Look here to
- How to implement log filtering based on `selectedLevel`?
- Where is the periodic log refresh mechanism started and stopped?
- How to programmatically clear all logs and reset the panel state?
- How to check if a log message contains a stack trace pattern?
- How to extract the summary or the full stack trace from a log message?

## Not here
- The structure definition for a single log entry (`LogEntry` interface) is defined here, but its usage contract is managed by the logger.
- The implementation details of log retrieval are in `EngineLogger` ([engine/engine-logger.md](/engine/engine-logger.md)).
- Internationalization strings are managed via `scoped` from `i18n` ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Initializing and Polling Logs
1. The component initializes (`ngOnInit`) by calling `refreshLogs()` to get the current log state.
2. It then sets up a `setInterval` timer that calls `refreshLogs()` every 250 milliseconds.
3. `refreshLogs()` fetches logs via `EngineLogger.getLogs()`. If the length of the retrieved logs differs from `this.logs.length`, `this.logs` is updated, and `this.cdr.markForCheck()` is called to trigger UI update.
4. Upon component destruction (`ngOnDestroy`), the polling interval is cleared using `clearInterval(this.pollInterval)`.

### Filtering Logs
1. Accessing `filteredLogs` checks `this.selectedLevel`.
2. If `this.selectedLevel` is "all", the entire `this.logs` array is returned.
3. Otherwise, `this.logs` is filtered to include only entries where `log.level` matches `this.selectedLevel`.

## Changing it
### Modifying the Polling Frequency
1. Change the interval value in `ngOnInit` from `250` to the desired time in `setInterval(() => { this.refreshLogs(); }, [new_interval])`.
2. Ensure the corresponding cleanup logic in `ngOnDestroy` remains intact to prevent memory leaks.

### Changing Log Update Logic
1. Modify the condition inside `refreshLogs()`: `if (currentLogs.length !== this.logs.length)` to change when a UI update is triggered (e.g., checking for content change instead of just length).
2. If the update logic changes, ensure `this.cdr.markForCheck()` is called appropriately to reflect the change in the view.

## Contracts & pitfalls
- The component relies on `EngineLogger.getLogs()` returning an array whose length change triggers a UI refresh via `this.cdr.markForCheck()`.
- The log filtering relies on `LogEntry.level` matching the string values defined in `this.selectedLevel` ("all", "error", etc.).
- The stack trace detection (`hasStackTrace`) is strictly dependent on the presence of the substring `"\n    at "`.
- The log summary extraction (`getLogSummary`) assumes the stack trace starts exactly at `"\n    at "`.

## Configuration
No configuration.
