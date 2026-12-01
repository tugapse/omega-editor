## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **main.ts** | [src/main.ts](/src/main.ts) |

This component serves as the primary entry point for the application, responsible for initializing and bootstrapping the entire Angular application structure. Its main responsibility is to load the application configuration and instantiate the root `App` component, thereby kicking off the application lifecycle.

Architecturally, this file acts as the application bootstrap controller. It imports necessary configuration (`appConfig`) and the root component (`App`), and then uses the `bootstrapApplication` function to mount the application into the browser environment. It also handles the initialization of the external `omega-game-engine` by attaching it globally to the `window` object.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The core logic involves importing necessary modules, configuring the application using `appConfig`, and then invoking `bootstrapApplication(App, appConfig)`. A secondary piece of logic involves dynamically assigning the imported `OmegaEngine` module to the global `window` object under the key `'omega-game-engine'`.
- **Side Effects:** The code mutates the global state by assigning `OmegaEngine` to `(window as any)['omega-game-engine']`. It also performs console logging upon application failure.
- **Error Handling:** The `bootstrapApplication` call is wrapped in a `.catch()` block, which directs any initialization errors to `console.error(err)`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/platform-browser`
- **Internal:** [./app/app.config](/src/app/app.config.md), [./app/app](/src/app/app.md)