## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **scriptTemplate** | [src/code-editor/script-templates.ts](/src/code-editor/script-templates.ts) |

This component provides factory functions to generate boilerplate code strings for different types of scripts within the application ecosystem. It abstracts the creation of standard structural templates, allowing developers to quickly scaffold new files for game logic, entity behaviors, or generic serializable classes without manually writing the boilerplate imports and class definitions.

This module serves as a template generator utility, fitting within the scaffolding or utility layer of the application. It relies on specific types defined within the `omega-game-engine` package to ensure the generated code adheres to the expected architecture of the core game engine components.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ScriptTemplate` | Type | Defines the allowed types of script templates: 'game', 'behaviour', or 'class'. |
| `scriptTemplate` | Function | Generates a complete string containing the boilerplate code for a script based on the provided `ScriptTemplate` and a specified `className`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The function uses a `switch` statement on the `template` argument to return a pre-formatted string literal. Each case constructs a distinct code block, injecting the provided `className` where necessary, and importing specific classes from `"omega-game-engine"`.
- **Side Effects:** None. The function only performs string concatenation and returns a string value.
- **Error Handling:** None. The function relies on the input `template` matching one of the defined `ScriptTemplate` members; otherwise, it implicitly returns `undefined` (though the TypeScript definition suggests exhaustive checking).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** `omega-game-engine` (External dependency used within generated code).