import { CUBEMAP_SIDES, CubemapFile, CubemapSide, FallbackTextures, FileCubemap, LoadedImage } from 'omega-game-engine';
import { sideName, sideTowards } from 'src/editor/cubemap/side-names';
import { lookAtSide, lookDirection, sideTransform } from 'src/editor/cubemap/view/cube-placement';

type Colour = [number, number, number];

/** What tells a side's image apart: its own red; green on its right half; blue on its top half. */
const redOf = (side: CubemapSide): number => 40 * (CUBEMAP_SIDES.findIndex((s) => s.id === side) + 1);

function picture(side: CubemapSide): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  for (const [x, y] of [[0, 0], [8, 0], [0, 8], [8, 8]] as const) {
    ctx.fillStyle = `rgb(${redOf(side)}, ${x ? 255 : 0}, ${y ? 0 : 255})`;
    ctx.fillRect(x, y, 8, 8);
  }
  return canvas;
}

/** The colour a cubemap has in a direction, read by a shader as games do. */
function reader(gl: WebGL2RenderingContext): (texture: WebGLTexture, direction: readonly number[]) => Colour {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, '#version 300 es\nvoid main() { gl_Position = vec4(0.0, 0.0, 0.0, 1.0); gl_PointSize = 4.0; }'],
    [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; uniform samplerCube c; uniform vec3 d; out vec4 o; void main() { o = textureLod(c, d, 0.0); }'],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return (texture, direction) => {
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, texture);
    gl.uniform3f(gl.getUniformLocation(program, 'd'), direction[0]!, direction[1]!, direction[2]!);
    gl.drawArrays(gl.POINTS, 0, 1);
    const pixel = new Uint8Array(4);
    gl.readPixels(gl.drawingBufferWidth / 2, gl.drawingBufferHeight / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    return [pixel[0]!, pixel[1]!, pixel[2]!];
  };
}

function context(): WebGL2RenderingContext {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 8;
  const gl = canvas.getContext('webgl2');
  if (!gl) pending('No WebGL2 here.');
  return gl!;
}

describe('Cubemap sides', () => {
  it('each image is towards its axis, the right way round from inside', async () => {
    const gl = context(), read = reader(gl);
    const cube = new FileCubemap(gl, 'asset://cube', {
      loadText: async () => CubemapFile.write(Object.fromEntries(CUBEMAP_SIDES.map((s) => [s.id, s.id]))),
      loadImage: async (uri) => picture(uri as CubemapSide) as unknown as LoadedImage,
    });
    await cube.load();
    for (const side of CUBEMAP_SIDES) {
      for (const [x, y] of [[-0.5, 0.5], [0.5, 0.5], [-0.5, -0.5], [0.5, -0.5]] as const) {
        const direction = side.forward.map((f, i) => f + x * side.right[i]! + y * side.up[i]!);
        expect(read(cube.glTexture!, direction)).withContext(`${side.id} ${x} ${y}`).toEqual([redOf(side.id), x > 0 ? 255 : 0, y > 0 ? 255 : 0]);
      }
    }
    expect(gl.getError()).toBe(gl.NO_ERROR);
  });

  it('a side without an image, or whose image is lost, is black and the others stay', async () => {
    const gl = context(), read = reader(gl);
    spyOn(console, 'error');
    const cube = new FileCubemap(gl, 'asset://cube', {
      loadText: async () => CubemapFile.write({ front: 'front', left: 'lost' }),
      loadImage: async (uri) => {
        if (uri === 'lost') throw new Error('404');
        return picture(uri as CubemapSide) as unknown as LoadedImage;
      },
    });
    await cube.load();
    expect(read(cube.glTexture!, [0, 0, 1])).toEqual([0, 0, 0]);
    expect(read(cube.glTexture!, [-1, 0, 0])).toEqual([0, 0, 0]);
    expect(read(cube.glTexture!, [0.5, 0.5, -1])).toEqual([redOf('front'), 255, 255]);
    expect(read(FallbackTextures.cube(gl), [1, 0, 0])).toEqual([0, 0, 0]);
  });

  it('are named with their axis', () => {
    expect(sideName('front')).toContain('(\u2212Z)');
    expect(sideName('right')).toContain('(+X)');
    expect(sideTowards([0.9, 0.1, -0.3]).id).toBe('right');
  });

  it('the view turns to a side, and the page has it where the world has', () => {
    for (const side of CUBEMAP_SIDES) {
      expect(sideTowards(lookDirection(lookAtSide(side))).id).toBe(side.id);
      const m = sideTransform(side, 200).slice(9, -1).split(',').map(Number);
      // The page's Y goes down: its x is the image's right, its y the image's down.
      expect(m.slice(0, 3)).toEqual([side.right[0], -side.right[1], side.right[2]].map((n) => n + 0));
      expect(m.slice(4, 7)).toEqual([-side.up[0], side.up[1], -side.up[2]].map((n) => n + 0));
      expect(m.slice(12, 15)).toEqual([side.forward[0] * 100, -side.forward[1] * 100, side.forward[2] * 100].map((n) => n + 0));
    }
  });
});
