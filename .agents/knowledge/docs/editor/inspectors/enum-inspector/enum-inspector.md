## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EnumInspector | [editor/inspectors/enum-inspector/enum-inspector.ts](/editor/inspectors/enum-inspector/enum-inspector.ts) |

This component is designed to provide a user interface element for inspecting and selecting a value from a predefined set of enumerated options. Its primary responsibility is to encapsulate the logic for displaying a dropdown menu populated with structured items and managing the selection state based on an external numerical input.

It functions as a presentation component within the application's editor suite. It relies on the `DropdownComponent` from [app/components/dropdown/dropdown.md] to render the selection mechanism, acting as a specialized wrapper that handles the specific data structure required for enum inspection.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `label` | Input | The string label displayed for the inspector component. |
| `items` | Input | An array of `DropdownItem` objects representing the available enum values. |
| `selected` | Input/Setter | Binds the component's selection to an external numerical value. The setter finds the corresponding `DropdownItem` based on the value. |
| `change` | Output | Emits the selected `DropdownItem` when the user makes a selection via the dropdown. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages the display and selection state. The setter for `selected` performs a lookup within the `items` array to match the input number against the `value` property of the `DropdownItem`s.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [app/components/dropdown/dropdown.md]
