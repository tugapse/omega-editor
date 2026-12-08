## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| OmegaCoreBridgeService | /app/services/omega-core-bridge.service.ts |

This component serves as the primary bridge between the TypeScript/JavaScript environment and a compiled .NET WebAssembly runtime. Its core responsibility is managing the lifecycle of the .NET runtime, loading necessary assemblies, and exposing methods from the compiled C# code to the application layer for execution.

It functions as a service layer component, abstracting the complex initialization and interaction patterns required to communicate with the external .NET runtime. It allows other parts of the application, such as those potentially managed by [main.md](/main.md), to utilize the computational capabilities provided by the core engine without needing direct knowledge of the WebAssembly loading process.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `OmegaCoreBridgeService` | Class | Manages the connection and interaction with the .NET WebAssembly runtime. |
| `initializeEngine()` | Method | Asynchronously initializes the .NET runtime, loads required assemblies, and returns the exported engine interface. |
| `runTestCalculation()` | Method | Executes a predefined test calculation using the initialized engine's `EngineMath.CalculateTransform`. |
| `calculateTransform(x: number, y: number, scale: number): Promise<number>` | Method | Publicly exposes the engine's transformation calculation functionality. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `initializeEngine` method handles the asynchronous loading of the .NET runtime via a specific JavaScript module (`/assets/wasm/dotnet.js`). It configures the runtime with necessary assembly names and resource loaders. It attempts to retrieve exports from `omega-engine-core.dll` and falls back to `omega-engine-core` if the first attempt fails.
- **Side Effects:** Interacts with the filesystem/network via loading external assets (`/assets/wasm/dotnet.js`) and performs console logging (`console.log`, `console.error`, `console.warn`).
- **Error Handling:** Catches errors during runtime initialization, logging them to the console and re-throwing the error. The `calculateTransform` method explicitly throws an `Error` if the expected `EngineMath` exports are not found after initialization.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None
