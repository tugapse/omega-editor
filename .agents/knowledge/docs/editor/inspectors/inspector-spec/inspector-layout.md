# InspectorLayout (`src/editor/inspectors/inspector-spec/inspector-layout.ts`)

This file is responsible for transforming a class's defined inspection specification into a structured, renderable layout of property rows for the inspector UI.

## Look here to
- How to convert a target object and its properties into an `InspectorLayout` structure.
- Where to find the logic for ordering fields within a section based on `FieldSpec` order.
- How to generate the `SettingNumber` object used for slider fields.
- What the `DEFAULT_SPACE` value is used for in the layout rows.

## Not here
- The definition of `FieldSpec` or `InspectorRange`: these are imported from `omega-game-engine`.
- The specific text lookups or descriptions: these are handled by `InspectorTexts` and `TextLookup`.
- The definition of `InspectedProperty`: this is an interface defined within this file but is used as a generic constraint.

## How it works
### Creating the InspectorLayout
1. Call `InspectorLayouts.of(target, properties, lookup)` to initiate the layout generation.
2. `getInspectorSpec(target)` retrieves the full specification from the target object's class.
3. Properties are iterated over, and based on `field?.header`, they are grouped into sections stored in a `Map`.
4. For each section, the items are sorted using `InspectorLayouts.rank` (prioritizing fields with explicit `field.order`).
5. The sorted items are then processed sequentially, calling `InspectorLayouts.row` for each to build the `InspectorRow` objects.
6. Finally, the resulting `InspectorLayout` is constructed using the class description from `texts.classDescription(spec.description)`.

### Generating a Row
1. `InspectorLayouts.row` processes a single `InspectedProperty`.
2. If the field has an `enum`, the property's type is set to `'enum'`, and `InspectorLayouts.enumItems` is called to generate the options.
3. The label and tooltip are generated using `texts.label` and `texts.tooltip`.
4. If the value is a number and the field has a `range`, a `SettingNumber` is created via `InspectorLayouts.slider`.
5. The final `InspectorRow` is assembled, applying `DEFAULT_SPACE` if `field?.space === true`.

## Changing it
### Modifying field ordering within a section
1. Adjust the logic inside `InspectorLayouts.of` where sections are processed.
2. Modify the comparison function passed to `list.sort` to change how `InspectorLayouts.rank` is used or how the fallback index is treated.
3. Ensure `InspectorLayouts.rank` correctly handles `field?.order` if you change how it's interpreted (e.g., changing `field.order - 1e9` to a different comparison).

### Changing how numeric fields are represented as sliders
1. Modify `InspectorLayouts.row` to alter the condition that checks for a range (`numeric && field?.range`).
2. If you change the required parameters for the slider, update `InspectorLayouts.slider` accordingly.
3. If you change how `step` is calculated, modify `InspectorLayouts.step`.

## Contracts & pitfalls
- The section grouping relies on the `field?.header` being present on the `FieldSpec`. If a field lacks a header, it defaults to the section of the field declared immediately before it.
- The sorting logic in `InspectorLayouts.of` prioritizes fields with an explicit `field.order` over their declaration index.
- `InspectorLayouts.clamp` assumes that if `row.min` or `row.max` are not set, they should default to `Infinity` or `-Infinity` respectively when clamping a number.
- The `enumItems` method filters out keys that can be parsed as numbers (`Number.isNaN(+k)`), meaning numeric enums will not have their reverse names included in the dropdown options.

## Configuration
No configuration.
