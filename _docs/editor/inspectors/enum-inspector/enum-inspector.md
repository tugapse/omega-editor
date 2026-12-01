## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EnumInspector** | [editor/inspectors/enum-inspector/enum-inspector.ts](/editor/inspectors/enum-inspector/enum-inspector.ts) |

This component is designed to provide a user interface element for inspecting and selecting a value from a predefined set of enumerated options. It wraps a dropdown mechanism, allowing the user to view a label and select one of the available items provided via input properties.

It functions as a specialized UI component within the editor's inspection system. It consumes data structures like `DropdownItem` and communicates user selections back up the component hierarchy via an `@Output` event, fitting into the presentation layer of the application.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EnumInspector` | Class | Manages the display and selection logic for an enum-like dropdown interface. |
| `label` | Input | The descriptive label displayed alongside the inspector. |
| `items` | Input | An array of `DropdownItem` objects representing the available choices. |
| `selected` | Input/Setter | Binds the currently selected item by its numerical value. The setter automatically finds the corresponding `DropdownItem`. |
| `change` | Output | Emits the selected `DropdownItem` whenever the user makes a change in the dropdown. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes with a required `label` and an array of `items`. The setter for `selected` handles the logic to find the matching `DropdownItem` within the `items` array based on the provided numerical value, defaulting to the first item if no match is found. The component uses `ChangeDetectionStrategy.Eager` for immediate updates.
- **Side Effects:** None.
- **Error Handling:** The setter for `selected` includes a fallback mechanism, defaulting to `this.items[0]` if the provided value does not match any item.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [DropdownComponent](/src/app/components/dropdown/dropdown.md)