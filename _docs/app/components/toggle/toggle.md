## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Toggle | [app/components/toggle/toggle.ts](/app/components/toggle/toggle.ts) |

This component is responsible for providing a reusable UI toggle switch. Its primary function is to manage a binary state (on/off) and notify parent components when that state changes. It encapsulates the visual representation and the mechanism for emitting state updates.

As a UI component, `Toggle` sits at the presentation layer of the application. It accepts an initial state via the `active` input and emits a boolean change event through its `change` output, allowing consuming components to react to user interaction or state changes.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `Toggle` | Class | Represents the toggle switch component. It exposes an `@Input()` named `active` to set the initial state and an `@Output()` named `change` to emit the current boolean state upon interaction. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component utilizes Angular's change detection strategy set to `Eager`. It exposes an `EventEmitter` (`change`) which is triggered when the component's state is manipulated (though the internal logic for triggering this is implied by the structure, the mechanism is the emission itself).
- **Side Effects:** None. The component only manages internal state bindings and emits events to its parent.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None