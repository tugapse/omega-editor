## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **main.ts** | [src/main.ts](/src/main.ts) |

This component serves as the primary entry point for the application, responsible for bootstrapping the Angular application instance. Its main responsibility is to initialize the application using the provided configuration and then execute the necessary startup sequence.

It acts as the initialization layer for the entire application structure. It coordinates the loading of the main `App` component and its configuration (`appConfig`), while also integrating external libraries like `omega-game-engine` into the global scope for application-wide access.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The code imports and uses `bootstrapApplication` from `@angular/platform-browser` to start the Angular application. It also performs a global mutation by assigning the imported `OmegaEngine` to the `window` object under the key `'omega-game-engine'`.
- **Side Effects:** Mutates the global `window` object by attaching `OmegaEngine`. It also initiates the application lifecycle, which involves rendering the UI.
- **Error Handling:** It uses `.catch((err) => console.error(err))` on the bootstrap promise to catch and log any errors that occur during the application initialization process.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/platform-browser`, `omega-game-engine`
- **Internal:** [./app/app.config](/src/app/app.config.md), [./app/app](/src/app/app.md)