# EntityClipboardService (`editor/services/entity-clipboard.service.ts`)

This service manages the clipboard state for entities within the editor, tracking copied or cut entities and controlling whether pasted entities retain their original IDs.

## Look here to
- How to set the entity snapshots in the clipboard, distinguishing between a copy and a cut operation.
- Where to retrieve the entity snapshots and determine if the IDs should be preserved upon pasting.
- How to check if there are any entities currently available in the clipboard.

## Not here
- The structure of an individual entity snapshot: defined in [editor/services/entity-snapshot.service.ts](/editor/services/entity-snapshot.service.md).

## How it works
### Setting the Clipboard State
1. Call `set(snapshots: EntitySnapshot[], cut: boolean)`: The `copied` signal is updated with the provided `snapshots`, and the `moving` flag is set to the value of `cut`.
### Retrieving Clipboard Content
1. Call `take()`: The current value of `this.copied()` is returned as `snapshots`. The `keepIds` boolean is set to the current state of `this.moving`, and then `this.moving` is immediately reset to `false`.

## Changing it
### Changing the ID preservation logic
1. Modify the logic within `take()` to change how `keepIds` is determined, potentially by checking a different state variable instead of `this.moving`.
2. Update the `set()` method if the new state variable needs to be managed there.

## Contracts & pitfalls
- The `moving` flag is transient; it is set in `set()` but immediately consumed and reset in `take()`.
- The first call to `take()` after `set()` with `cut: true` will return `keepIds: true`; subsequent calls will return `keepIds: false`.
- The service relies on `EntitySnapshot` objects provided by [editor/services/entity-snapshot.service.ts](/editor/services/entity-snapshot.service.md).

## Configuration
No configuration.
