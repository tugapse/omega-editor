# AsyncPixelReader (`src/editor/viewport/scene-editor/async-pixel-reader.ts`)

This class manages the asynchronous retrieval of a single pixel's RGBA data from the bound WebGL framebuffer without causing the main thread to stall while waiting for GPU completion.

## Look here to
- How do I request a pixel read without blocking the rendering loop?
- Where is the mechanism to check if a previously requested pixel read has completed?
- How should I clean up the WebGL resources associated with the reader?
- What is the difference between `request` and a standard `readPixels` call?

## Not here
- The main application entry point or overall system initialization: check [main.md](/main.md).

## How it works
### Initiating an Asynchronous Read
1. Check `busy` property: If `this.fence` is not null, the reader is busy, and `request` returns false.
2. Buffer initialization: If `this.buffer` is null, a new `WebGLBuffer` is created, bound to `gl.PIXEL_PACK_BUFFER`, and initialized with size 4 using `gl.STREAM_READ`.
3. Pixel request: `gl.readPixels` is called for the specified (x, y) coordinates, targeting 1x1 pixel, RGBA format, and unsigned byte type.
4. Fence creation: `this.fence` is set to a new `WebGLSync` created via `gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)`.
5. Synchronization trigger: `gl.flush()` is called to ensure the command is sent to the GPU.
6. Return: `request` returns true if successful.

### Polling for Pixel Data
1. Check completion: `poll` checks if `this.fence` exists and if `gl.getSyncParameter(this.fence, gl.SYNC_STATUS)` equals `gl.SIGNALED`. If not signaled, it returns null.
2. Cleanup fence: If signaled, `gl.deleteSync(this.fence)` is called, and `this.fence` is reset to null.
3. Data retrieval: The buffer is bound to `gl.PIXEL_PACK_BUFFER`, and `gl.getBufferSubData` copies the pixel data into `this.pixel`.
4. Return: The `this.pixel` Uint8Array is returned.

## Changing it
### Modifying the Buffer Initialization Strategy
1. Change the buffer creation logic within `request` if a different buffer type or size is required.
2. Ensure the `gl.PIXEL_PACK_BUFFER` binding and `gl.bufferData` call correctly reflect the new requirements.
3. Verify that `poll` correctly uses the buffer for data retrieval after the change.

## Contracts & pitfalls
- The `request` method must only be called when `busy` is false; calling it while busy will fail silently (return false).
- The `poll` method must not be called until the GPU has signaled the fence, otherwise, it returns null and does not block.
- The `destroy` method must be called to prevent memory leaks of the `fence` and `buffer` resources.
- `request` relies on the framebuffer being bound correctly *before* this class is used to read from it.

## Configuration
No configuration.
