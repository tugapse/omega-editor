## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| BooleanInspector | [editor/components/inspector-components/boolean-inspector/boolean-inspector.ts](/editor/components/inspector-components/boolean-inspector/boolean-inspector.ts) |

This component is responsible for providing a user interface element to display and toggle a boolean state within an inspector panel. Its primary function is to encapsulate the logic and presentation necessary for a simple on/off switch, allowing external systems to control and react to the state change.

It serves as a presentation component within the application's UI layer. It receives the current state and label via inputs and emits a change event when the user interacts with the underlying toggle component, integrating with the broader state management flow managed by parent components.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `active` | Input | The current boolean state of the inspector element. Defaults to `false`. |
| `label` | Input | The descriptive text label associated with the boolean state. Defaults to an empty string. |
| `change` | Output | An event emitter that fires a new boolean value whenever the state is toggled by the user. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component utilizes an internal `Toggle` component to render the switch. It binds the `active` input to the toggle's state and listens for the toggle's output to emit the corresponding boolean value via its own `change` output event.
- **Side Effects:** None. The component is purely declarative, managing presentation based on inputs and emitting events.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [app/components/toggle/toggle.ts](/app/components/toggle/toggle.ts)
