# ChipToggleList (`editor/components/inspector-components/chip-toggle-list/chip-toggle-list.ts`)

This component renders a list of toggle chips, typically used within inspectors to allow multi-selection filtering of items like layers or biomes.

## Look here to
- How to pass the list of items to the `editor-chip-toggle-list` component
- How to trigger an event when a specific chip is toggled
- What structure the `ChipToggleItem` interface requires for items
- How to set a title for the chip list display

## Not here
- The rendering logic of the individual chip: handled in `./chip-toggle-list.html`
- The styling rules for the chips: handled in `./chip-toggle-list.scss`

## How it works
### Component Initialization
1. The component receives an array of `ChipToggleItem`s via the `@Input() items`.
2. It receives an optional string title via the `@Input() listTitle`.
3. It emits an event via `@Output() toggleIndex` when a selection change occurs.

## Changing it
### Modifying the input data structure
1. Update the `ChipToggleItem` interface in `editor/components/inspector-components/chip-toggle-list/chip-toggle-list.ts`.
2. Ensure any calling component updates its data source to match the new structure.

## Contracts & pitfalls
- The component relies on the `items` input being an array of objects conforming to `ChipToggleItem`.
- The `ChangeDetectionStrategy.OnPush` means changes must be explicitly detected by Angular or by providing new input references.
- The `toggleIndex` output emits the zero-based index (`number`) of the toggled item.

## Configuration
No configuration.
