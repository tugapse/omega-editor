# AssetSlotKinds (`src/editor/inspectors/asset-slot/asset-slot-kinds.ts`)

This file defines the types and configurations for different kinds of asset slots, specifying which file extensions they accept and associated metadata like icons and error messages.

## Look here to
- How do I check if a given file name matches the criteria for an 'image' slot?
- What are the specific file extension regular expressions for 'cubemap' or 'sky' slots?
- Where is the mapping between `AssetSlotKind` and its associated metadata (icon, keys)?
- How can I determine if a slot accepts a file based on its kind and a file object?

## Not here
- The definition of the `AssetSlotKind` union type itself (it is defined here).
- The implementation of the UI rendering logic that consumes these kinds.

## How it works
### Determining file acceptance
1. Call `slotTakes(kind, file)` with an `AssetSlotKind` and a file object `{ name: string }`.
2. The function accesses `ASSET_SLOT_KINDS[kind]`.
3. It executes the `files` RegExp associated with that kind against `file.name`.
4. Returns `true` if the test matches, otherwise `false`.

### Defining slot metadata
1. The constant `ASSET_SLOT_KINDS` maps each `AssetSlotKind` ('image', 'cubemap', 'sky') to a `SlotKind` object.
2. Each `SlotKind` contains a `files` RegExp, an `icon` string, and keys for `titleKey`, `emptyKey`, and `wrongKey`.

## Changing it
### Adding a new AssetSlotKind
1. Define a new string literal for the `AssetSlotKind` union type.
2. Add an entry to `ASSET_SLOT_KINDS` for the new kind, providing its specific `files` RegExp, `icon`, and localized keys.
3. Update any consuming code that relies on the exhaustive list of kinds.

## Contracts & pitfalls
- The `files` RegExp in `ASSET_SLOT_KINDS` dictates acceptance; modifying this changes the file validation logic for that slot kind.
- The `slotTakes` function relies strictly on the `name` property of the input file object `{ name: string }`.
- The string keys (`titleKey`, `emptyKey`, `wrongKey`) must correspond to valid keys in the application's localization system.

## Configuration
No configuration.
