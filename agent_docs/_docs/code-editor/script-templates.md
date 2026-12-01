## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ScriptTemplates | [code-editor/script-templates.ts](/code-editor/script-templates.ts) |

This component provides utility functions and type definitions for generating boilerplate code templates for different types of scripts within the application. It abstracts the creation of standard structures for game logic, entity behaviors, and general serializable classes, ensuring consistency across new script implementations.

It functions as a code generation utility, fitting into the infrastructure layer responsible for scaffolding new functional units. It relies on predefined structures from the `omega-game-engine` to ensure generated code adheres to the core engine's API contracts.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ScriptTemplate` | Type | A union type defining the valid template types: 'game', 'behaviour', or 'class'. |
| `scriptTemplate` | Function | Generates a string containing the complete source code for a script based on the provided `ScriptTemplate` and a desired `className`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `scriptTemplate` function uses a `switch` statement to select the appropriate template string based on the `ScriptTemplate` input. Each case returns a pre-formatted string containing necessary imports and class definitions specific to that template type.
- **Side Effects:** None. The function only constructs and returns strings.
- **Error Handling:** No explicit error handling is present; invalid `ScriptTemplate` inputs will result in no return value from the `switch` block (though TypeScript typing suggests this is unlikely in controlled usage).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** `omega-game-engine` (used within generated templates).