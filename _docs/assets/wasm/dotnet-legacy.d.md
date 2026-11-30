## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **dotnet-legacy.d.ts** | [assets/wasm/dotnet-legacy.d.ts](/assets/wasm/dotnet-legacy.d.ts) |

This file serves as a declaration file (`.d.ts`) providing TypeScript definitions for legacy interoperability layers between JavaScript/TypeScript environments and a .NET runtime compiled to WebAssembly (Wasm). It defines the structures and interfaces necessary to interact with low-level memory management, pointers, and managed objects within the Wasm environment.

It acts as a bridge, exposing deprecated but functional APIs (`BINDINGType` and `MONOType`) that allow JavaScript code to call into specific, older functionalities of the Mono runtime. Developers are strongly advised to use modern, attribute-based APIs instead of these legacy definitions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ManagedPointer` | Interface | Represents a managed pointer type within the Wasm context. |
| `NativePointer` | Interface | Represents a native pointer type within the Wasm context. |
| `VoidPtr` | Interface | Extends `NativePointer` and specifically brands itself as a void pointer. |
| `MonoObject` | Interface | Represents a generic managed object type, inheriting from `ManagedPointer`. |
| `MonoString` | Interface | Represents a managed string object, inheriting from `MonoObject`. |
| `MonoArray` | Interface | Represents a managed array object, inheriting from `MonoObject`. |
| `MonoObjectRef` | Interface | Represents a reference to a managed object, inheriting from `ManagedPointer`. |
| `MemOffset` | Type | A union type representing possible memory offsets: `number`, `VoidPtr`, `NativePointer`, or `ManagedPointer`. |
| `NumberOrPointer` | Type | A union type representing possible values: `number`, `VoidPtr`, `NativePointer`, or `ManagedPointer`. |
| `WasmRoot<T extends MonoObject>` | Interface | Defines the interface for a managed root object, providing methods to access, manipulate, and release the underlying object. |
| `WasmRootBuffer` | Interface | Defines the interface for a managed buffer root, allowing indexed access and manipulation of pointers within a buffer. |
| `BINDINGType` | Type | An object type containing deprecated functions for binding static methods and calling assembly entry points. |
| `MONOType` | Type | An object type containing deprecated functions for runtime configuration, heap manipulation, and main execution entry points. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component primarily defines structural contracts (interfaces and types) for memory and object interaction within the Wasm runtime. The types like `WasmRoot` define methods for lifecycle management (e.g., `release()`) and data transfer (e.g., `copy_from()`).
- **Side Effects:** The types within `BINDINGType` and `MONOType` explicitly describe functions that perform side effects, such as loading bytes into the heap (`mono_wasm_load_bytes_into_heap`), setting environment variables (`mono_wasm_setenv`), and executing main application logic (`mono_run_main`).
- **Error Handling:** The documentation within `BINDINGType` and `MONOType` indicates that certain functions are "Not GC or thread safe," implying potential risks related to state management and concurrency errors if not handled correctly by the caller.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.