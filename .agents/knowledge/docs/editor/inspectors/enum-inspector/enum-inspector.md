# EnumInspector (`src/editor/inspectors/enum-inspector/enum-inspector.ts`)

This component renders a dropdown selector for displaying and allowing selection of values from a predefined list of enum items.

## Look here to
- How to pass the label and list of items to the EnumInspector component
- How to programmatically set the currently selected item in the EnumInspector
- Where to listen for a change event when a user selects a new item in the dropdown
- How to modify the structure of the items passed into the inspector

## Not here
- The implementation details of the dropdown UI itself ([app/components/dropdown/dropdown.md]).
- How the component is used within the larger editor context.

## How it works
### Rendering the Enum Selector
1. The component receives `label` (string) and `items` (DropdownItem[]) via `@Input`.
2. The component uses the `selected` setter to determine the initial `_selected` item based on the input `value` (number).
3. The component renders the dropdown using `DropdownComponent` (defined in `enum-inspector.html`).
4. When the user interacts with the dropdown, the `change` `@Output` event emits the selected `DropdownItem`.

## Changing it
### Changing the input structure
1. Modify the expected structure of `DropdownItem` if the underlying data changes.
2. Update the logic within the `selected` setter to correctly map the input `value` to the new item structure.

## Contracts & pitfalls
- The `selected` setter assumes the input `value` (number) corresponds to an item's `value` property (which is treated as a number via `+e.value == value`).
- If no item matches the input `value`, the component defaults to selecting the first item in `items`.
- The component relies on `DropdownComponent` to handle the visual selection and emit the correct `DropdownItem` on change.

## Configuration
No configuration.
