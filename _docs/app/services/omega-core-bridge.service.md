## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **OmegaCoreBridgeService** | [app/services/omega-core-bridge.service.ts](/app/services/omega-core-bridge.service.ts) |

This component serves as the primary bridge between the Angular application environment and an external .NET WebAssembly runtime. Its core responsibility is to manage the lifecycle of the .NET runtime, initialize it by loading necessary assemblies and resources, and expose methods to interact with the functionality provided by the loaded C# code.

Architecturally, this service acts as a specialized integration layer. It encapsulates the complex initialization logic required to bootstrap the WebAssembly runtime, allowing other parts of the application to consume the high-level functionality exposed by the .NET core engine via methods like `calculateTransform`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `OmegaEngineExports` | Interface | Defines the expected structure of the exports returned by the .NET runtime, including nested objects for `OmegaCore` and `EngineMath`. |
| `OmegaCoreBridgeService` | Class | Manages the connection and interaction with the external .NET WebAssembly engine. |
| `initializeEngine()` | Method | Asynchronously initializes the .NET WebAssembly runtime, returning the full `OmegaEngineExports` object upon success. |
| `runTestCalculation()` | Method | Executes a predefined test calculation using the initialized engine's `CalculateTransform` method and logs the result. |
| `calculateTransform(x: number, y: number, scale: number): Promise<number>` | Method | Public interface to execute the `CalculateTransform` function from the engine, providing a strongly typed wrapper for the operation. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service first checks its internal state (`isInitialized`) to prevent redundant initialization. If not initialized, it dynamically imports the `dotnet.js` script. It then configures the .NET runtime using `withConfig` to specify assembly names and resource mappings. It attempts to retrieve exports from `omega-engine-core.dll`, falling back to `omega-engine-core` if the DLL extension fails. Subsequent calls to methods like `calculateTransform` rely on this successfully loaded `dotNetExports`.
- **Side Effects:** Interacts with the network by importing `dotnet.js` from `/assets/wasm/dotnet.js` and by loading WASM/JS modules specified in the configuration. It also uses `console.log` and `console.error` for runtime output.
- **Error Handling:** It uses a `try...catch` block around the entire initialization process, logging errors and re-throwing them. A specific fallback mechanism is implemented within the export retrieval to handle cases where `getAssemblyExports("omega-engine-core.dll")` fails.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None