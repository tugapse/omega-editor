# SourcePanel (`editor/props/creator/panels/source-panel/source-panel.ts`)

This component renders the panel responsible for selecting the specific prop generator based on the prop's category.

## Look here to
- How to change which generator options are available for a given prop category?
- Where is the mechanism to notify the parent component that the generator selection has changed?
- How to customize the label displayed for a specific generator ID within the panel?
- What are the required inputs (`category` and `generator`) for this panel to function?

## Not here
- The definition of available generators per category: found in [editor/props/generators/prop-generators.md](/editor/props/generators/prop-generators.md).
- The definition of `PropCategory` and `GeneratorId`: found in [editor/props/prop-types.md](/editor/props/prop-types.md).
- The implementation details of the inspector toggle panel: found in [editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md](/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md).

## How it works
### Rendering the Panel
1. The `SourcePanel` component initializes, receiving required `category` and `generator` inputs.
2. It computes the available generator options using `PropGenerators.for(this.category())`.
3. The panel renders its template (`./source-panel.html`), which presumably contains a selection element.
4. When an event occurs on the selection element, `pick(e)` is called, which emits the selected `GeneratorId` via the `changed` output.

## Changing it
### Changing available generators for a category
1. Modify the logic within `PropGenerators.for()` in [editor/props/generators/prop-generators.md](/editor/props/generators/prop-generators.md) to include or exclude desired generators for a specific `PropCategory`.
2. Ensure the `PropCategory` used matches the one passed as input to `SourcePanel`.

### Modifying the change notification
1. Change the logic inside `pick(e)` in this file to emit a different type or value when the selection changes.
2. Update any consuming components that listen to the `changed` output.

## Contracts & pitfalls
- The `category` and `generator` inputs must be provided when instantiating `SourcePanel`.
- The `pick(e)` method assumes the event target is an `HTMLSelectElement` and that its `value` corresponds to a valid `GeneratorId`.
- The component relies on `PropGenerators.for()` correctly mapping the input `PropCategory` to a set of valid generators.

## Configuration
No configuration.
