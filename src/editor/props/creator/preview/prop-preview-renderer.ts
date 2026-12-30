/**
 * Draws one baked prop mesh on its own canvas (WebGL2), straight from the
 * baked vertex format: what the preview shows is what the .prop.bin holds.
 * Separate from the engine on purpose, so the Prop Creator does not need a
 * second engine. It stands on a grid of metres on a clear day, with its shadow, a person
 * beside it for the scale, and the wind of a scene.
 */
import { mat4 } from 'gl-matrix';
import { AlphaCoverage } from 'omega-game-engine';
import { BakedMesh } from '@editor/props/format/prop-vertices';
import { PERSON_HEIGHT, PersonMesh } from './person-mesh';
import { FieldShape, PreviewCopy, PreviewField } from './preview-field';
import { PreviewGround } from './preview-ground';
import { PreviewMesh } from './preview-mesh';
import { PreviewProgram } from './preview-program';
import { PreviewShadow } from './preview-shadow';
import { PROP_FS, PROP_VS, SHADOW_FS, SHADOW_VS, SKY_FS, SKY_VS } from './preview-shaders';

/** The winds of a new PropRendererBehaviour and of a terrain's grass: direction (x, z), strength (m) and speed. */
const WIND = [Math.cos((37 * Math.PI) / 180), Math.sin((37 * Math.PI) / 180), 0.25, 0.9], GRASS_WIND = [0.8, 0.6, 0.12, 1.6];
const STILL = [0, 0, 0, 0];
const AT_ORIGIN: PreviewCopy[] = [{ place: [0, 0, 0, 1], turn: 0 }];
/** Where the person stands: to the right of the first view, this far from the edge of the prop, and under a wide crown (m). */
const PERSON_SIDE = [Math.cos(0.6), -Math.sin(0.6)], PERSON_GAP = 0.7, PERSON_UNDER = 2;
const PERSON_COLOR = [0.36, 0.3, 0.26];
/** Side of the ground, in sizes of the prop. */
const GROUND = 60;

/** The camera around the prop. */
export interface OrbitView {
  yaw: number;
  pitch: number;
  distance: number;
}

export class PropPreviewRenderer {
  private readonly gl: WebGL2RenderingContext;
  private readonly lit: PreviewProgram;
  private readonly depth: PreviewProgram;
  private readonly sky: PreviewProgram;
  private readonly prop: PreviewMesh;
  private readonly figure: PreviewMesh;
  private readonly ground: PreviewMesh;
  private readonly shadow: PreviewShadow;
  private readonly texture: WebGLTexture;
  private readonly normalTexture: WebGLTexture;
  private readonly grounds: PreviewGround;
  private hasNormal = false;
  private doubleSided = false;
  /** Shows the baked AO alone instead of the lit texture. */
  aoOnly = false;
  /** Alpha below which texels are cut out, as the bake's header says. */
  alphaCutoff = 0;
  /** Stands outdoors; otherwise on nothing, for a picture. */
  outdoors = true;
  /** Metres of one unit of the prop. */
  metres = 1;
  /** A person stands beside it. */
  person = false;
  /** A bit of field of it, on grass, in place of one alone on the grid; true for the usual one. */
  field: boolean | FieldShape = false;
  /** Whether it has a shadow. */
  shadows = true;
  /** It is grass: short blades hardly bend. */
  grass = false;
  /** Seconds the wind has blown, or null for none. */
  windTime: number | null = null;

  /**
   * @param canvas The canvas to draw on.
   * @throws Error when the browser has no WebGL2.
   */
  constructor(private readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) throw new Error('WebGL2 is not available.');
    this.gl = gl;
    this.lit = new PreviewProgram(gl, PROP_VS, PROP_FS);
    this.depth = new PreviewProgram(gl, SHADOW_VS, SHADOW_FS);
    this.sky = new PreviewProgram(gl, SKY_VS, SKY_FS);
    this.prop = new PreviewMesh(gl);
    this.figure = new PreviewMesh(gl).set(PersonMesh.make());
    this.ground = new PreviewMesh(gl).set(PropPreviewRenderer.square());
    this.shadow = new PreviewShadow(gl);
    this.normalTexture = gl.createTexture()!;
    this.grounds = new PreviewGround(gl);
    this.texture = gl.createTexture()!;
    this.setTexture(new ImageData(new Uint8ClampedArray([200, 200, 200, 255]), 1, 1));
  }

  /**
   * Shows a mesh.
   * @param mesh The baked mesh.
   * @param doubleSided Draw the back of its triangles too (blades, leaves).
   */
  setMesh(mesh: BakedMesh, doubleSided = false): void {
    this.doubleSided = doubleSided;
    this.prop.set(mesh);
  }

  /**
   * Uses an image as the albedo.
   * @param image Its pixels.
   * @param repeatsUp Repeat it past its top and bottom.
   * @param cutoff Alpha below which it is cut out: its smaller versions keep as much of it.
   */
  setTexture(image: ImageData, repeatsUp = false, cutoff = 0): void {
    this.upload(this.texture, image, repeatsUp);
    if (!(cutoff > 0)) return;
    const gl = this.gl, { width, height } = image;
    AlphaCoverage.levels(new Uint8Array(image.data), width, height, cutoff).forEach((l, i) => gl.texSubImage2D(gl.TEXTURE_2D, i, 0, 0, l.width, l.height, gl.RGBA, gl.UNSIGNED_BYTE, l.rgba));
  }

  /**
   * Lights the prop with a normal map.
   * @param image Its pixels, or null for none.
   * @param repeatsUp Repeat it past its top and bottom.
   */
  setNormal(image: ImageData | null, repeatsUp = false): void {
    this.hasNormal = !!image;
    if (image) this.upload(this.normalTexture, image, repeatsUp);
  }

  /**
   * Draws a frame.
   * @param view The orbit camera; its distance is in prop heights.
   */
  draw(view: OrbitView): void {
    const gl = this.gl;
    this.fit();
    const copies = this.copies(), place = this.personPlace();
    gl.enable(gl.DEPTH_TEST);
    if (this.outdoors && !this.aoOnly) this.takeShadow(place, copies);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const tall = Math.max(this.prop.height, place ? PERSON_HEIGHT / this.metres : 0, 0.1), size = Math.max(tall, this.reach(place) / (0.72 * Math.min(this.canvas.width / this.canvas.height, 1.4)));
    const viewProj = this.viewProj(view, tall, size) as Float32Array;
    if (this.outdoors) this.drawSky(viewProj);

    const p = this.lit.use();
    p.matrix('uViewProj', viewProj);
    p.matrix('uSunViewProj', this.shadow.viewProj as Float32Array);
    p.float('uShadowTexel', this.shadow.texel);
    p.int('uHasShadow', this.outdoors && !this.aoOnly ? 1 : 0);
    p.float('uFar', (size * GROUND) / 2);
    p.int('uAlbedo', 0);
    p.int('uNormalMap', 1);
    p.int('uShadow', 2);
    p.int('uGrid', 3);
    const ground = this.grounds.of(this.field ? 'grass' : 'grid');
    this.bind(3, ground.texture);
    p.float('uGridMetres', ground.metres);
    p.vector('uFoot', [...ground.color, this.field ? 1 : 0]);
    p.int('uHasNormal', this.hasNormal ? 1 : 0);
    this.bind(1, this.hasNormal ? this.normalTexture : null);
    this.bind(2, this.shadow.texture);
    this.bind(0, this.texture);
    if (this.outdoors) {
      p.int('uMode', 1);
      this.stand(p, { place: [0, 0, 0, (size * GROUND) / 2], turn: 0 });
      this.blow(p, false);
      this.ground.draw();
    }
    if (place) {
      p.int('uMode', this.aoOnly ? 2 : 3);
      p.float('uCutoff', 0);
      p.vector('uPlain', PERSON_COLOR);
      this.stand(p, { place, turn: 0 });
      this.figure.draw();
    }
    p.int('uMode', this.aoOnly ? 2 : 0);
    p.float('uCutoff', this.alphaCutoff);
    this.blow(p, true);
    this.drawProp(p, copies);
    gl.bindVertexArray(null);
  }

  /** Frees the GPU objects and the context. */
  destroy(): void {
    for (const thing of [this.prop, this.figure, this.ground, this.shadow, this.lit, this.depth, this.sky]) thing.destroy();
    this.gl.deleteTexture(this.texture);
    this.gl.deleteTexture(this.normalTexture);
    this.grounds.destroy();
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  /** The canvas as large as it is shown. */
  private fit(): void {
    const dpr = window.devicePixelRatio || 1, canvas = this.canvas;
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
  }

  private viewProj(view: OrbitView, tall: number, size: number): mat4 {
    const d = view.distance * size, target: [number, number, number] = [0, tall * 0.45, 0];
    const eye: [number, number, number] = [
      Math.cos(view.pitch) * Math.sin(view.yaw) * d,
      // Never under the ground, which would hide everything.
      Math.max(target[1] + Math.sin(view.pitch) * d, size * 0.03),
      Math.cos(view.pitch) * Math.cos(view.yaw) * d,
    ];
    const proj = mat4.perspective(mat4.create(), (40 * Math.PI) / 180, this.canvas.width / this.canvas.height, 0.01 * size, 100 * size);
    return mat4.multiply(mat4.create(), proj, mat4.lookAt(mat4.create(), eye, target, [0, 1, 0]));
  }

  /** Where the person stands and the size of a metre there, or null for none. */
  private personPlace(): PreviewCopy['place'] | null {
    if (!this.person || !this.outdoors) return null;
    const away = ((this.fieldShape?.reach ?? Math.min(this.prop.radius * this.metres, PERSON_UNDER)) + PERSON_GAP) / this.metres;
    return [PERSON_SIDE[0] * away, 0, PERSON_SIDE[1] * away, 1 / this.metres];
  }

  private get fieldShape(): FieldShape | null {
    return this.field === true ? PreviewField.of(this.prop.height * this.metres) : this.field || null;
  }

  /** Where there is one of it. */
  private copies(): PreviewCopy[] {
    const field = this.fieldShape;
    return field ? PreviewField.copies(field, this.metres) : AT_ORIGIN;
  }

  /** How far what stands there goes from the middle. */
  private reach(place: number[] | null): number {
    const field = this.fieldShape;
    return Math.max(field ? field.reach / this.metres : this.prop.radius, place ? Math.hypot(place[0], place[2]) + 0.4 / this.metres : 0);
  }

  private takeShadow(place: PreviewCopy['place'] | null, copies: PreviewCopy[]): void {
    const height = Math.max(this.prop.height, place ? PERSON_HEIGHT / this.metres : 0);
    this.shadow.take(height, this.reach(place), () => {
      const p = this.depth.use();
      p.matrix('uViewProj', this.shadow.viewProj as Float32Array);
      p.int('uAlbedo', 0);
      this.bind(0, this.texture);
      if (place) {
        p.float('uCutoff', 0);
        this.stand(p, { place, turn: 0 });
        this.blow(p, false);
        this.figure.draw();
      }
      if (!this.shadows) return;
      p.float('uCutoff', this.alphaCutoff);
      this.blow(p, true);
      this.drawProp(p, copies);
    });
  }

  private drawSky(viewProj: mat4): void {
    const gl = this.gl;
    this.sky.use().matrix('uInverse', (mat4.invert(mat4.create(), viewProj) ?? mat4.create()) as Float32Array);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST);
  }

  private stand(p: PreviewProgram, { place, turn }: PreviewCopy): void {
    p.vector('uPlace', place);
    p.pair('uTurn', Math.cos(turn), Math.sin(turn));
  }

  private drawProp(p: PreviewProgram, copies: PreviewCopy[]): void {
    const gl = this.gl;
    if (!this.doubleSided) gl.enable(gl.CULL_FACE);
    for (const copy of copies) {
      this.stand(p, copy);
      this.prop.draw();
    }
    gl.disable(gl.CULL_FACE);
  }

  /** As the terrain's shader bends grass. */
  private get wind(): readonly number[] {
    if (!this.grass) return WIND;
    const [x, z, strength, speed] = GRASS_WIND;
    return [x, z, strength * Math.min(this.prop.height * this.metres * 2, 1.2), speed];
  }

  private blow(p: PreviewProgram, on: boolean): void {
    p.vector('uWind', on && this.windTime !== null ? this.wind : STILL);
    p.float('uTime', this.windTime ?? 0);
    p.float('uMetres', this.metres);
  }

  private bind(unit: number, texture: WebGLTexture | null): void {
    this.gl.activeTexture(this.gl.TEXTURE0 + unit);
    this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
  }

  private upload(texture: WebGLTexture, image: ImageData, repeatsUp: boolean): void {
    const gl = this.gl;
    this.bind(0, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeatsUp ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  }

  /** The ground: a square of side 2 at y = 0. */
  private static square(): BakedMesh {
    const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    return { vertices: new Float32Array(corners.flatMap(([x, z]) => [x, 0, z, 0, 1, 0, 0, 0, 0.5, 0, 0, 1])), indices: new Uint32Array([0, 2, 1, 1, 2, 3]) };
  }
}
