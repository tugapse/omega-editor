## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AsyncPixelReader | [src/editor/behaviours/scene-editor/async-pixel-reader.ts](/src/editor/behaviours/scene-editor/async-pixel-reader.ts) |

This component provides a mechanism to asynchronously read individual pixels from a bound framebuffer without blocking the rendering pipeline. By utilizing WebGL's `readPixels` combined with synchronization fences, it allows the application to request pixel data while the GPU is busy rendering subsequent frames, preventing performance stalls that would occur with a synchronous read.

It functions as a specialized utility service within the scene editor's rendering context. It manages the lifecycle of the necessary WebGL resources—the pixel buffer and the synchronization fence—to facilitate non-blocking data retrieval for inspection or processing, fitting into the broader rendering management layer.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `AsyncPixelReader` | Class | Manages asynchronous pixel reading from a WebGL framebuffer. |
| `busy` | Getter | Returns `true` if a pixel read request is currently pending synchronization. |
| `request(x: number, y: number): boolean` | Method | Initiates an asynchronous read request for the pixel at coordinates (x, y). Returns `false` if the reader is already busy. |
| `poll(): Uint8Array | null` | Method | Attempts to retrieve the pixel data if the asynchronous read has completed. Returns the pixel data array or `null` if the read is not yet signaled. |
| `destroy(): void` | Method | Releases all associated WebGL resources (buffer and fence). |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `request` method sets up a `WebGLBuffer` for pixel packing, calls `gl.readPixels` to queue the read operation, and immediately creates a `WebGLSync` fence using `gl.fenceSync`. The `poll` method checks the status of this fence using `gl.getSyncParameter`. If signaled, it retrieves the data using `gl.getBufferSubData` and then deletes the fence.
- **Side Effects:** Interacts heavily with the WebGL rendering context (`gl`), performing buffer creation, binding, data transfer (`readPixels`, `getBufferSubData`), and synchronization management (`fenceSync`, `deleteSync`).
- **Error Handling:** The component relies on the underlying WebGL context for error handling. It checks if `this.fence` is null in `poll()` to avoid querying an invalid fence.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `WebGL2RenderingContext`, `WebGLBuffer`, `WebGLSync`, `Uint8Array` (Browser/WebGL API types).
- **Internal:** None.