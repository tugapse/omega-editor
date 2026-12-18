# ChipToggleList (`editor/inspectors/controls/chip-toggle-list/chip-toggle-list.ts`)

This file defines the `ChipToggleList` component, which renders a list of interactive, toggleable chips, commonly used for filtering selections in inspector panels.

## Look here to
- How to modify the structure of an individual chip item (`ChipToggleItem`)
- Where to change the component's title display (`listTitle`)
- How to capture the index of a chip when it is toggled (`toggleIndex`)
- How to change the component's rendering behavior (e.g., change detection strategy)

## Not here
- The HTML template structure: defined in `./chip-toggle-list.html`.
- The styling rules: defined in `./chip-toggle-list.scss`.
- The definition of the `ChipToggleItem` interface itself (though it is defined here, its usage context is the component).

## How it works
### Rendering the Chip List
1. The `ChipToggleList` component receives an array of `ChipToggleItem`s via the `@Input() items`.
2. It renders the list, using the `listTitle` as a header.
3. When a user interacts with a chip, the component emits the index of the clicked item via the `@Output() toggleIndex` event.

## Changing it
### Modifying Chip Item Data Structure
1. Update the `ChipToggleItem` interface in `editor/inspectors/controls/chip-toggle-list/chip-toggle-list.ts`.
2. Ensure any consuming component correctly provides the new fields in its `items` input array.

### Changing the Component Title
1. Modify the `listTitle` `@Input()` property in `editor/inspectors/controls/chip-toggle-list/chip-toggle-list.ts`.
2. Update the calling component to provide the desired string value for `listTitle`.

## Contracts & pitfalls
- The component relies on the `items` array containing objects conforming strictly to the `ChipToggleItem` interface.
- The `toggleIndex` output emits a `number` representing the zero-based index of the toggled item.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning inputs must be replaced (not mutated) to trigger updates.

## Configuration
No configuration.
