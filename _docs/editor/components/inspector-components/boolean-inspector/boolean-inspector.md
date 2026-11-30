## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **BooleanInspector** | [editor/components/inspector-components/boolean-inspector/boolean-inspector.ts](/editor/components/inspector-components/boolean-inspector/boolean-inspector.ts) |

This component is designed to provide a user interface element for inspecting and modifying boolean state values within an editor context. Its primary responsibility is to encapsulate the logic and presentation necessary to toggle a boolean property, exposing its current state and a mechanism to emit changes back to the parent component.

It functions as a specialized UI component within the application's inspection panel architecture. It relies on the `Toggle` component, which is imported from [src/app/components/toggle/toggle](/src/app/components/toggle/toggle.md), to render the actual interactive switch, thereby abstracting the rendering details of the toggle mechanism itself.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `active` | Input | The current boolean state of the inspector, defaulting to `false`. |
| `label` | Input | A string label displayed alongside the boolean toggle, defaulting to an empty string. |
| `change` | Output | An `EventEmitter` that emits the new boolean value whenever the state is toggled. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component utilizes Angular's change detection strategy set to `Eager` for immediate updates. It receives the current state via the `active` input and exposes an output event, `change`, which is triggered when the underlying `Toggle` component signals a state change.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [src/app/components/toggle/toggle](/src/app/components/toggle/toggle.md)