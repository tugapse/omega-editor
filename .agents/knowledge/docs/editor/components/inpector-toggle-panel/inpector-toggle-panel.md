## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| InpectorTogglePanel | [editor/components/inpector-toggle-panel/inpector-toggle-panel.ts](/editor/components/inpector-toggle-panel/inpector-toggle-panel.ts) |

This component is responsible for rendering a collapsible panel element within the editor interface. Its primary function is to manage the visibility state of a panel, allowing users to toggle its expanded or collapsed state via user interaction. It accepts several inputs to customize its behavior, such as a display title, initial state, and whether it is permitted to collapse.

This component serves as a presentation layer element within the editor's UI structure. It relies on the [app/components/icon/icon.md](/app/components/icon/icon.md) component for rendering icons and emits a `toggle` event to notify parent components of any state changes, integrating it into the broader component hierarchy managed by the application.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `title` | Input | The string displayed as the title of the panel. Defaults to 'NoName'. |
| `collapsed` | Input | The current collapsed state of the panel. Defaults to `false`. |
| `isAbleToCollapse` | Input | A boolean determining if the panel can be collapsed. Defaults to `true`. |
| `isChild` | Input | A boolean indicating if this panel is a child component. Defaults to `false`. |
| `rightAlign` | Input | A boolean controlling the alignment of the panel elements. Defaults to `false`. |
| `toggle` | Output | An event emitter that emits the new boolean state (`true` for collapsed, `false` for expanded) when the panel is toggled. |
| `onToggle()` | Method | Toggles the internal `collapsed` state and emits the new state via the `toggle` output event. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `onToggle` method inverts the current value of the `collapsed` input property and then emits this new value through the `toggle` output event.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** [app/components/icon/icon.md](/app/components/icon/icon.md)
