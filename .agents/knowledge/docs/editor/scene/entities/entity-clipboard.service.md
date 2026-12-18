# EntityClipboardService (`editor/scene/entities/entity-clipboard.service.ts`)

This service manages the editor's entity clipboard, storing snapshots of entities that have been copied or cut, and dictates whether pasted entities should retain their original IDs.

## Look here to
- How to change the logic for preserving IDs when pasting after a 'cut' operation.
- Where to set the contents of the entity clipboard for a copy or cut action.
- How to check if the clipboard currently holds any entity snapshots.
- How to retrieve the clipboard contents along with the ID preservation flag.

## Not here
- The definition or structure of an individual entity snapshot: see [editor/scene/entities/entity-snapshot.service.ts](/editor/scene/entities/entity-snapshot.service.md).

## How it works
### Setting the Clipboard Content
1. Call `set(snapshots: EntitySnapshot[], cut: boolean)` to store the snapshots.
2. The `copied` signal is updated with the provided `snapshots`.
3. The `moving` flag is set to the value of `cut`.

### Retrieving Clipboard Data
1. Call `take()` to retrieve the data.
2. The `keepIds` boolean is set to the current value of `this.moving`.
3. `this.moving` is immediately reset to `false`.
4. The method returns an object containing the current `this.copied()` snapshots and the `keepIds` boolean.

## Changing it
### Modifying ID Preservation Logic
1. Modify the `take()` method to change how `keepIds` is determined or how `this.moving` is reset.
2. Ensure any calling code that relies on the `keepIds` boolean correctly handles the new logic.

## Contracts & pitfalls
- The first paste after a 'cut' operation must use the `keepIds: true` flag returned by `take()`.
- Subsequent pastes after a 'cut' operation must use the `keepIds: false` flag returned by `take()`.
- The `moving` flag is reset to `false` immediately upon calling `take()`, regardless of the subsequent paste operation.

## Configuration
No configuration.
