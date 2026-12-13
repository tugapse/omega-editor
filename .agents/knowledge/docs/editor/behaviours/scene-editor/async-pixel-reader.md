# AsyncPixelReader (`src/editor/behaviours/scene-editor/async-pixel-reader.ts`)

This class manages asynchronous reading of a single pixel from a bound framebuffer using WebGL2, avoiding GPU stalls associated with synchronous reads.

## Look here to
- Implement a new asynchronous read mechanism for a different rendering target.
- Change the buffer size or format used for pixel data retrieval.
- Determine when a pixel read operation has completed without blocking the main thread.
- Understand the lifecycle management of the WebGLSync object associated with a read request.

## Not here
- The definition of the `WebGL2RenderingContext` itself; this class consumes it.
- Logic for binding the framebuffer to which the pixel is being read; this class assumes the framebuffer is already bound.

## How it works
### Initiating an asynchronous read
1. Check `busy` property: If `this.fence` is set, return `false` immediately, blocking no new requests.
2. If `this.buffer` is null, create a new `WebGLBuffer`, bind it to `gl.PIXEL_PACK_BUFFER`, and allocate 4 bytes using `gl.bufferData` with `gl.STREAM_READ`.
3. Bind the buffer to `gl.PIXEL_PACK_BUFFER`.
4. Execute `gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, 0)` to queue the read command.
5. Unbind the buffer from `gl.PIXEL_PACK_BUFFER`.
6. Create a synchronization fence using `gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)` and store it in `this.fence`.
7. Call `gl.flush()` to ensure the command is sent to the GPU.
8. Return `true` to indicate the request was accepted.

### Retrieving the pixel data
1. Check `this.fence`: If `this.fence` is null or `gl.getSyncParameter(this.fence, gl.SYNC_STATUS)` is not `gl.SIGNALED`, return `null` (data is not ready).
2. If signaled, call `gl.deleteSync(this.fence)` and reset `this.fence` to `null`.
3. Bind `this.buffer` to `gl.PIXEL_PACK_BUFFER`.
4. Copy the data from the buffer into `this.pixel` using `gl.getBufferSubData`.
5. Unbind the buffer from `gl.PIXEL_PACK_BUFFER`.
6. Return `this.pixel`.

## Changing it
### Modifying the pixel format or size
1. Change the `gl.RGBA` and `gl.UNSIGNED_BYTE` constants passed to `gl.readPixels` in `request()`.
2. Update the initialization of `this.pixel` in the constructor or initialization logic if the size changes.
3. Ensure `gl.getBufferSubData` in `poll()` correctly reads the expected data size.

## Contracts & pitfalls
- The `request()` method will fail if `busy` is true, meaning only one asynchronous read can be pending at a time.
- `poll()` must be called repeatedly until it returns a non-null value, or the data will not be retrieved, even if the GPU has finished.
- The `destroy()` method must be called to release the `WebGLBuffer` and `WebGLSync` resources.
- The class assumes the framebuffer is already bound prior to calling `request()`.

## Configuration
No configuration.
