## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **dotnet-legacy.d.ts** | [assets/wasm/dotnet-legacy.d.ts](/assets/wasm/dotnet-legacy.d.ts) |

This file serves as a declaration file (`.d.ts`) defining the interfaces and types necessary for interacting with a legacy .NET runtime environment compiled to WebAssembly (Wasm). It provides strongly typed representations for low-level memory structures, object references, and various interoperability mechanisms between JavaScript and the Mono runtime.

It functions as a bridge layer, exposing deprecated but functional APIs (`BINDINGType` and `MONOType`) that allow JavaScript code to call into the underlying Mono runtime functions. This component is crucial for legacy integration within the broader application architecture, specifically handling the low-level communication layer between the host environment and the managed runtime.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ManagedPointer` | Interface | Represents a pointer managed by the runtime. |
| `NativePointer` | Interface | Represents a native memory pointer. |
| `VoidPtr` | Interface | A specific type of pointer indicating void type. |
| `MonoObject` | Interface | Base interface for objects managed by Mono. |
| `MonoString` | Interface | Represents a string object managed by Mono. |
| `MonoArray` | Interface | Represents an array object managed by Mono. |
| `MonoObjectRef` | Interface | A reference handle to a managed object. |
| `MemOffset` | Type | Union type representing various pointer or offset types. |
| `NumberOrPointer` | Type | Union type allowing numbers or pointer types. |
| `WasmRoot<T>` | Interface | Represents a managed root object, providing methods for address retrieval, value manipulation, and lifecycle management (release). |
| `WasmRootBuffer` | Interface | Represents a managed buffer root, allowing indexed access and manipulation of memory pointers. |
| `BINDINGType` | Type | Defines deprecated methods for binding static methods and calling assembly entry points. |
| `MONOType` | Type | Defines deprecated methods for runtime initialization, memory manipulation, and object creation/conversion. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The file primarily defines structural contracts (interfaces and types) rather than implementing logic. The types define how memory addresses (`ManagedPointer`, `VoidPtr`), managed objects (`MonoObject`, `MonoString`), and root references (`WasmRoot`) should behave when interacting with the Wasm runtime. The `BINDINGType` and `MONOType` types encapsulate collections of functions that perform runtime operations like loading bytes, setting environment variables, and performing type conversions.
- **Side Effects:** The types within `BINDINGType` and `MONOType` explicitly document side effects, such as memory manipulation (`mono_wasm_load_bytes_into_heap`), runtime initialization (`mono_wasm_runtime_ready`), and state mutation (e.g., `mono_wasm_setenv`).
- **Error Handling:** The types indicate potential failure points, such as `mono_wasm_load_icu_data` returning a boolean, and methods like `conv_string` returning `null` on failure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.