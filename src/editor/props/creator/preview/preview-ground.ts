import { TerrainMaterial } from 'omega-game-engine';

/** Texels along the picture of a ground, and how many metres it shows: the grid is a line a metre. */
const SIZE = 1024, METRES = { grid: 10, grass: 4 };

/** A ground of new terrains, on the GPU. */
export interface GroundPicture {
  texture: WebGLTexture;
  metres: number;
  /** Its average colour (linear). */
  color: [number, number, number];
}

/** The grounds the preview stands on, made when they are first seen. */
export class PreviewGround {
  private readonly made = new Map<keyof typeof METRES, GroundPicture>();

  constructor(private readonly gl: WebGL2RenderingContext) {}

  of(kind: keyof typeof METRES): GroundPicture {
    let ground = this.made.get(kind);
    if (!ground) this.made.set(kind, (ground = this.make(kind)));
    return ground;
  }

  destroy(): void {
    for (const { texture } of this.made.values()) this.gl.deleteTexture(texture);
  }

  private make(kind: keyof typeof METRES): GroundPicture {
    const gl = this.gl, texture = gl.createTexture()!, { size, albedo } = TerrainMaterial.groundTexture(kind, SIZE);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, new ImageData(new Uint8ClampedArray(albedo), size, size));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return { texture, metres: METRES[kind], color: PreviewGround.mean(albedo) };
  }

  private static mean(pixels: ArrayLike<number>): [number, number, number] {
    const sum = [0, 0, 0], step = 4 * 7;
    let n = 0;
    for (let i = 0; i < pixels.length; i += step, n++) for (let c = 0; c < 3; c++) sum[c] += (pixels[i + c] / 255) ** 2.2;
    return [sum[0] / n, sum[1] / n, sum[2] / n];
  }
}
