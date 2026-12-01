## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AsyncPixelReader | [src/editor/behaviours/scene-editor/async-pixel-reader.ts](/src/editor/behaviours/scene-editor/async-pixel-reader.ts) |

This component addresses the performance bottleneck associated with synchronous pixel reading from a WebGL framebuffer. Instead of blocking the rendering pipeline until the entire frame is drawn (which can be costly for complex scenes), `AsyncPixelReader` initiates a non-blocking request to copy a single pixel into a dedicated buffer and sets a synchronization fence.

It functions as a specialized utility service within the scene editor's rendering pipeline. It allows asynchronous querying of pixel data, decoupling the data retrieval from the immediate rendering loop, which is crucial for maintaining smooth frame rates during heavy scene interactions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| AsyncPixelReader | Class | Manages asynchronous reading of a single pixel from the bound framebuffer using WebGL synchronization primitives. |
| busy | Getter | Returns `true` if an asynchronous read request is currently pending (i.e., a fence is active). |
| request(x: number, y: number): boolean | Method | Initiates an asynchronous read request for the pixel at coordinates (x, y). Returns `false` if a read is already in progress. |
| poll(): Uint8Array | Method | Attempts to retrieve the pixel data. Returns the RGBA pixel array if the synchronization fence has signaled, otherwise returns `null`. |
| destroy(): void | Method | Cleans up all associated WebGL resources (buffers and fences). |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `request` method first ensures a pixel buffer exists, binds it to the `PIXEL_PACK_BUFFER`, executes `gl.readPixels`, and then creates a `gl.fenceSync` to mark the completion point. The `poll` method checks the status of this fence using `gl.getSyncParameter`. If signaled, it retrieves the data using `gl.getBufferSubData` before deleting the fence.
- **Side Effects:** Interacts heavily with the WebGL rendering context (`this.gl`), performing buffer creation/binding, pixel reading, fence creation/deletion, and data retrieval.
- **Error Handling:** The component relies on the underlying WebGL context for error handling. The `poll` method gracefully returns `null` if the fence has not signaled, preventing blocking behavior.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None (Relies on WebGL2RenderingContext API).
- **Internal:** None.