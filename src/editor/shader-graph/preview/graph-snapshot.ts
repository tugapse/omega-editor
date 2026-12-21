/**
 * A picture of a compiled graph on a ball, as the preview draws it: the
 * graph's icon in the assets.
 */
import { CompiledShaderGraph } from 'omega-game-engine';
import { GraphPreviewRenderer, PreviewImageLoader, PreviewView } from './graph-preview-renderer';

/** The side of the picture, in pixels. */
export const SNAPSHOT_SIZE = 192;

/** The preview's own starting view, a little closer so the ball fills the picture. */
const VIEW: PreviewView = { yaw: 0.5, pitch: 0.3, distance: 3.6 };

/**
 * Draws a graph on a ball, waits for its textures, and returns a PNG.
 * @param compiled The compiled graph.
 * @param loadImage Reads project images for its texture properties.
 * @throws Error when there is no WebGL2 or the graph does not compile on this GPU.
 */
export async function snapshotGraph(compiled: CompiledShaderGraph, loadImage: PreviewImageLoader, size = SNAPSHOT_SIZE): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const renderer = new GraphPreviewRenderer(canvas, loadImage, () => undefined, size);
  try {
    const error = renderer.setGraph(compiled);
    if (error) throw new Error(error);
    renderer.draw(VIEW); // asks for the textures
    await renderer.texturesLoaded();
    renderer.draw(VIEW);
    // Read in the same task as the draw: the drawing buffer is not kept after it.
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('The graph picture could not be made.');
    return blob;
  } finally {
    renderer.destroy();
  }
}
