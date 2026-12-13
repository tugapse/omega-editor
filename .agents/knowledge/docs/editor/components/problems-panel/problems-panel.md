# Problems Panel Component (`src/editor/components/problems-panel/problems-panel.ts`)

This component is responsible for displaying, filtering, and managing the log entries retrieved from the `EngineLogger` service within the editor interface.

## Look here to
- How to change the log refresh interval for the problems panel
- Where to modify the filtering logic based on `selectedLevel`
- How to clear all existing logs and reset the panel state
- How to implement custom logic for determining if a log message contains a stack trace
- Where to hook into the log retrieval process to change what is displayed

## Not here
- The core logging mechanism or log persistence: handled by [engine/logger.md](/engine/logger.md).
- Internationalization strings: managed via [i18n/i18n.md](/i18n/i18n.md).
- The component's HTML structure and styling: defined in `problems-panel.html` and `problems-panel.scss`.

## How it works
### Initialization and Polling
1. Upon component initialization (`ngOnInit`), `refreshLogs()` is called immediately to populate `this.logs`.
2. A `setInterval` loop is established in `ngOnInit` to call `refreshLogs()` every 250 milliseconds.
3. On component destruction (`ngOnDestroy`), the polling interval is cleared to prevent memory leaks.

### Log Refreshing
1. `refreshLogs()` calls `EngineLogger.getLogs()` to fetch the current log array.
2. It compares the length of the retrieved logs with `this.logs.length`.
3. If the lengths differ, `this.logs` is updated to the new array, and `this.cdr.markForCheck()` is called to trigger a UI update.

### Filtering and Display
1. The `filteredLogs` getter checks `this.selectedLevel`. If it is "all", the entire `this.logs` array is returned; otherwise, it filters `this.logs` to only include entries matching `this.selectedLevel`.

## Changing it
### Adjusting Log Polling Frequency
1. Modify the interval value (currently 250) within `ngOnInit` where `setInterval` is called.
2. Ensure the corresponding cleanup logic in `ngOnDestroy` remains intact to prevent resource leaks.

### Modifying Log Message Parsing
1. Change the logic inside `getLogSummary(message: string)` to alter how the message is truncated before the stack trace.
2. Change the logic inside `getStackTrace(message: string)` to alter how the stack trace is extracted after the marker `\n    at `.

## Contracts & pitfalls
- The component relies on `EngineLogger.getLogs()` returning an array matching the `LogEntry` structure (`{level: string, message: string, timestamp: number}`).
- The polling mechanism relies on the assumption that log additions are discrete events that change the array length; if logs are modified in place without adding new entries, the UI might not update correctly.
- The `hasStackTrace` method strictly relies on the presence of the substring `\n    at ` within the log message to identify a stack trace.
- The component uses `ChangeDetectionStrategy.Eager`, meaning manual change detection calls (`this.cdr.markForCheck()`) are used to force updates when logs change.

## Configuration
No configuration.
