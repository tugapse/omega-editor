## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **OmegaCoreBridgeService** | [app/services/omega-core-bridge.service.ts](/app/services/omega-core-bridge.service.ts) |

This component serves as the primary bridge between the Angular application environment and a compiled .NET WebAssembly runtime. Its core responsibility is to handle the asynchronous initialization of the .NET runtime, load the necessary assemblies (like `omega-engine-core.dll`), and expose the functionality contained within those assemblies to the TypeScript application layer.

Architecturally, `OmegaCoreBridgeService` functions as a dedicated service layer, abstracting complex interop logic. It manages the connection lifecycle, allowing other parts of the application to safely call methods like `CalculateTransform` by first ensuring the underlying .NET engine is fully initialized via `initializeEngine()`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `OmegaEngineExports` | Interface | Defines the expected structure of the exported objects from the .NET runtime, including `OmegaCore` and `EngineMath`. |
| `OmegaCoreBridgeService` | Class | Manages the connection and interaction with the .NET WebAssembly runtime. |
| `initializeEngine()` | Method | Asynchronously initializes the .NET runtime, loading configurations and assemblies. Returns the `OmegaEngineExports` object upon success. |
| `runTestCalculation()` | Method | Executes a predefined test calculation using the initialized engine's `CalculateTransform` method. |
| `calculateTransform(x: number, y: number, scale: number): Promise<number>` | Method | Public method to invoke the `CalculateTransform` function from the .NET engine with provided coordinates and scale. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service first checks its internal state (`isInitialized`). If not initialized, it dynamically imports the `dotnet.js` script. It then configures the .NET runtime using `withConfig` to specify assembly names and resource locations. It attempts to retrieve exports from `omega-engine-core.dll`, falling back to `omega-engine-core` if the first attempt fails.
- **Side Effects:** Interacts with the network by importing external scripts (`/assets/wasm/dotnet.js`) and loading WASM/DLL resources from the `/assets/wasm/` directory. It also uses `console.log` and `console.error` for logging.
- **Error Handling:** It uses `try...catch` blocks extensively. The primary initialization logic catches errors during runtime creation or export retrieval, logging the failure and re-throwing the error. A specific fallback mechanism is implemented when retrieving assembly exports.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None