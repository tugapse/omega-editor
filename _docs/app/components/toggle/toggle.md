## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **Toggle** | [app/components/toggle/toggle.ts](/app/components/toggle/toggle.ts) |

This component is responsible for rendering a user interface toggle switch, allowing users to represent a binary state (on/off). Its primary function is to manage and emit changes in this state when the user interacts with the visual element.

It serves as a presentational UI component within the application's frontend layer. It accepts the current state via the `active` input and communicates state changes upwards to parent components via the `change` output event.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `Toggle` | Class | Represents the toggle switch component. It exposes an `@Input()` named `active` (boolean) to receive the current state and an `@Output()` named `change` (EventEmitter<boolean>) to emit state changes. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component is configured to use `ChangeDetectionStrategy.Eager`, ensuring that state changes are detected immediately. It binds the internal state to the `@Input() active` property and emits a boolean value through the `@Output() change` event upon user interaction (handled in the associated template).
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None