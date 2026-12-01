## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **BooleanInspector** | [editor/components/inspector-components/boolean-inspector/boolean-inspector.ts](/editor/components/inspector-components/boolean-inspector/boolean-inspector.ts) |

This component is responsible for providing a user interface element that allows users to toggle a boolean state. It encapsulates the logic and presentation necessary to display a boolean value and emit an event when that value is changed by the user.

It functions as a presentation layer UI component within the editor's inspector panel. It receives the current state via the `active` input and notifies parent components of state changes through the `change` output event, leveraging the `Toggle` component for its visual representation.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `BooleanInspector` | Class | Component definition that accepts `active` (boolean) and `label` (string) inputs, and emits a `change` event containing the new boolean state. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component utilizes Angular's change detection strategy set to `Eager`. It binds its internal state representation to the `@Input() active` property and emits the new state via the `@Output() change` event when the embedded `Toggle` component triggers an update.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [src/app/components/toggle/toggle](/src/app/components/toggle/toggle.md)