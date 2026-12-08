## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AsyncPixelReader | [editor/behaviours/scene-editor/async-pixel-reader.ts](/editor/behaviours/scene-editor/async-pixel-reader.ts) |

This component addresses the performance bottleneck associated with synchronous pixel reading from a framebuffer, which can stall the rendering pipeline, especially when rendering complex scenes like terrains. Its primary responsibility is to initiate a pixel read operation asynchronously, allowing the main rendering thread to continue execution while the GPU processes the request.

It functions as a specialized utility service within the scene editor's rendering subsystem. It manages the necessary WebGL resources—a pixel buffer and a synchronization fence—to facilitate non-blocking data retrieval from the GPU context, interfacing directly with the rendering context provided during its instantiation.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `busy` | Getter | Returns a boolean indicating if an asynchronous read request is currently pending on the GPU. |
| `request(x: number, y: number): boolean` | Method | Initiates an asynchronous request to read a single pixel at coordinates (x, y). Returns `true` if the request was successfully queued, and `false` if the reader is already busy. |
| `poll(): Uint8Array | null` | Method | Attempts to retrieve the pixel data if the asynchronous read has completed. Returns the RGBA pixel data as a `Uint8Array`, or `null` if the data is not yet available. |
| `destroy(): void` | Method | Cleans up all associated WebGL resources (the sync fence and the pixel buffer). |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `request` method first checks if a fence exists. If not, it creates a pixel buffer, binds it to the `PIXEL_PACK_BUFFER`, executes `gl.readPixels` for a 1x1 area, binds the buffer back to null, and then creates a synchronization fence using `gl.fenceSync`. The `poll` method checks the status of this fence using `gl.getSyncParameter`. If signaled, it retrieves the data using `gl.getBufferSubData` before deleting the fence.
- **Side Effects:** Interacts heavily with the WebGL rendering context (`gl`), performing buffer creation/binding, reading pixels, creating/deleting sync fences, and retrieving buffer data.
- **Error Handling:** The component relies on the WebGL context for error handling. The `poll` method gracefully handles the case where the fence is not signaled by returning `null`, effectively implementing a non-blocking wait mechanism.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.
