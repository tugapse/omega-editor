# EnumInspector (`editor/inspectors/enum-inspector/enum-inspector.ts`)

This component renders a dropdown interface allowing users to select a value from a predefined list of enum items.

## Look here to
- How to change the label displayed for the enum selection dropdown?
- How to supply the list of available enum options to the component?
- How to programmatically set the initially selected enum item?
- How to capture the user's selection change event?

## Not here
- The definition or structure of `DropdownItem`: See [app/components/dropdown/dropdown.md](/app/components/dropdown/dropdown.md).
- The implementation of the underlying dropdown UI: See [app/components/dropdown/dropdown.md](/app/components/dropdown/dropdown.md).

## How it works
### Rendering the Inspector
1. The component initializes by receiving a `label` (required) and an array of `items` (optional) via `@Input`.
2. The component uses the `DropdownComponent` to render the selection interface.
3. The component maintains an internal state `_selected` which is populated when the `selected` `@Input` setter is called.
4. When the user interacts with the dropdown, the `change` `@Output` event emits the newly selected `DropdownItem`.

### Setting the Selection
1. When the `selected` `@Input` setter is invoked with a numeric `value`, the component searches the `items` array for a `DropdownItem` whose `value` matches the input `value` (after coercing the item's value to a number).
2. If a match is found, `_selected` is set to that item; otherwise, `_selected` defaults to the first item in the `items` array.

## Changing it
### Modifying the default selection behavior
1. Adjust the logic within the `selected` setter in `EnumInspector` to change the fallback behavior when no matching item is found.
2. Ensure the `items` input array is populated correctly before setting the `selected` input.

## Contracts & pitfalls
- The `selected` setter expects a numeric `value` which must correspond to the numeric representation of an item's `value` property within the `items` array.
- If `items` is provided but the `selected` value does not match any item, the component defaults to displaying the first item in the `items` array.
- The `label` input is required and must be provided for the component to function correctly.

## Configuration
No configuration.
