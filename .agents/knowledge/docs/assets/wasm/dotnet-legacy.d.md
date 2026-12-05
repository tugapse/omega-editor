## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **dotnet-legacy** | [assets/wasm/dotnet-legacy.d.ts](/assets/wasm/dotnet-legacy.d.ts) |

This file serves as a TypeScript declaration file (`.d.ts`) defining the interfaces and types necessary for interacting with a legacy .NET runtime environment compiled to WebAssembly (Wasm). It provides strongly-typed representations for low-level memory structures, managed objects, and various interoperability functions that bridge JavaScript/TypeScript with the underlying Mono runtime.

This component acts as a foundational API contract layer for the Wasm integration. It defines types like `MonoObject`, `WasmRoot`, and utility types like `BINDINGType` and `MONOType`, which are used by higher-level components, such as those potentially found in [main.md](/main.md), to safely manage memory and execute runtime operations.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ManagedPointer` | Interface | Represents a managed pointer type within the runtime. |
| `NativePointer` | Interface | Represents a native pointer type within the runtime. |
| `VoidPtr` | Interface | Extends `NativePointer` and represents a void pointer. |
| `MonoObject` | Interface | Base interface for managed objects in the runtime. |
| `MonoString` | Interface | Represents a managed string object. |
| `MonoArray` | Interface | Represents a managed array object. |
| `MonoObjectRef` | Interface | Represents a reference to a managed object. |
| `WasmRoot<T extends MonoObject>` | Interface | Defines methods for managing a root object, including address retrieval, value access, and memory copying. |
| `WasmRootBuffer` | Interface | Defines methods for managing a root buffer, allowing indexed access and memory operations. |
| `BINDINGType` | Type | A type alias containing deprecated functions for static binding and assembly entry point calls. |
| `MONOType` | Type | A type alias containing deprecated functions for runtime configuration, heap manipulation, and main execution. |

## 3. Implementation Details & Side Effects
- **Core Logic:** This file does not contain executable logic; it solely defines the structure (interfaces and types) for external interactions. The types define complex data structures for memory management (`MemOffset`, `MonoObjectRef`) and provide methods for object lifecycle management (`release()`, `copy_from()`).
- **Side Effects:** None (as a declaration file).
- **Error Handling:** None (as a declaration file).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.
