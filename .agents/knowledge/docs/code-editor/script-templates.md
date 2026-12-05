## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **scriptTemplate** | [code-editor/script-templates.ts](/code-editor/script-templates.ts) |

This component is responsible for generating boilerplate source code strings based on predefined script templates. It provides standardized starting points for different types of scripts within the application, such as game logic, entity behaviors, or serializable classes.

It serves as a utility within the code editor subsystem, providing structured code scaffolding that developers can use to quickly instantiate new files without writing the foundational structure manually. This abstracts the repetitive setup logic away from the user interface or file creation process.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ScriptTemplate` | Type | Defines the allowed types of script templates: 'game', 'behaviour', or 'class'. |
| `scriptTemplate` | Function | Generates a complete string of code based on the provided `template` and `className`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The function uses a `switch` statement on the input `template` to return a pre-formatted string template. Each case injects the provided `className` into the appropriate boilerplate structure, which includes necessary imports from `"omega-game-engine"`.
- **Side Effects:** None. The function only performs string construction and returns a string.
- **Error Handling:** None explicitly implemented; invalid `ScriptTemplate` inputs will fall through the switch and return `undefined` (or potentially throw if TypeScript strictness is enforced, but based on the code, it returns `undefined` if the type check is bypassed).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.
