## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **Toggle** | [app/components/toggle/toggle.ts](/app/components/toggle/toggle.ts) |

This component provides a reusable UI element designed to represent a binary state switch, such as an on/off toggle. Its primary responsibility is to manage and emit changes in its internal state based on user interaction within its associated template.

It functions as a presentation component within the application's UI layer. It receives its initial state via the `@Input()` binding and communicates state changes externally through the `@Output()` event emitter, allowing parent components to react to the toggle's status changes.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `Toggle` | Class | Represents the toggle switch component. It exposes an `active` input property (boolean) and a `change` output event emitter (boolean). |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component structure is defined by Angular decorators. It uses `ChangeDetectionStrategy.Eager` to ensure immediate state updates. The core logic involves binding the component's internal state to the `active` input and emitting a boolean value via the `change` output when the toggle state is manipulated.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None
