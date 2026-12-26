import { mat4 } from 'gl-matrix';
import { Camera, SceneEntity, SkinnedMeshRendererBehaviour } from 'omega-game-engine';
import { PoseSkeleton } from '@editor/animation/pose/pose-skeleton';
import { BoneInfluence, JointInfluence } from './bone-influence';
import { INFLUENCE_FS, INFLUENCE_VS } from './influence-shader';

/** Paints on a character's meshes what a bone moves, over the drawn scene and with its depth. */
export class InfluencePainter {
  /** Undefined until it is first needed, null when it does not compile. */
  private program: WebGLProgram | null | undefined;
  private vao: WebGLVertexArrayObject | null = null;
  private readonly uniforms = new Map<string, WebGLUniformLocation | null>();
  private readonly viewProjection = mat4.create();
  private bone: SceneEntity | null = null;
  private skeleton: PoseSkeleton | null = null;
  private influences = new Map<SkinnedMeshRendererBehaviour, JointInfluence>();

  constructor(private readonly gl: WebGL2RenderingContext) {}

  draw(skeleton: PoseSkeleton | null, bone: SceneEntity | null): void {
    const camera = Camera.mainCamera;
    if (!skeleton || !bone || !camera || !skeleton.has(bone)) return;
    if (this.program === undefined) this.program = this.build();
    const { program } = this;
    if (!program) return;
    this.look(skeleton, bone);
    const gl = this.gl;
    const blend = gl.isEnabled(gl.BLEND), cull = gl.isEnabled(gl.CULL_FACE), depth = gl.isEnabled(gl.DEPTH_TEST);
    const func = gl.getParameter(gl.DEPTH_FUNC) as number, mask = gl.getParameter(gl.DEPTH_WRITEMASK) as boolean;
    const from = [gl.BLEND_SRC_RGB, gl.BLEND_DST_RGB, gl.BLEND_SRC_ALPHA, gl.BLEND_DST_ALPHA].map((p) => gl.getParameter(p) as number);
    gl.useProgram(program);
    gl.bindVertexArray(this.vao);
    gl.enable(gl.BLEND);
    // The canvas stays as opaque as it is.
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(false);
    // Just over the surface it colours.
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(-1, -4);
    mat4.multiply(this.viewProjection, camera.projectionMatrix, camera.viewMatrix);
    gl.uniformMatrix4fv(this.at('u_viewProjection'), false, this.viewProjection);
    gl.uniform1i(this.at('u_jointTexture'), 0);
    for (const [skin, influence] of this.influences) this.mesh(program, skin, influence);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindVertexArray(null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.depthFunc(func);
    gl.depthMask(mask);
    gl.blendFuncSeparate(from[0], from[1], from[2], from[3]);
    if (!blend) gl.disable(gl.BLEND);
    if (cull) gl.enable(gl.CULL_FACE);
    if (!depth) gl.disable(gl.DEPTH_TEST);
  }

  destroy(): void {
    if (this.program) this.gl.deleteProgram(this.program);
    if (this.vao) this.gl.deleteVertexArray(this.vao);
    this.program = this.vao = null;
  }

  /** What the bone moves, worked out once for each bone. */
  private look(skeleton: PoseSkeleton, bone: SceneEntity): void {
    if (skeleton === this.skeleton && bone === this.bone) return;
    this.skeleton = skeleton;
    this.bone = bone;
    this.influences = new Map(skeleton.skins.map((skin) => [skin, BoneInfluence.of(skeleton, skin, bone)]));
  }

  private mesh(program: WebGLProgram, skin: SkinnedMeshRendererBehaviour, { own, carried }: JointInfluence): void {
    const { shader, jointTexture, parent } = skin, data = skin.mesh?.meshData, buffers = shader?.buffers;
    if (!jointTexture || !data || !buffers?.position || !buffers.joints || !buffers.weights || !buffers.indices || buffers.interleaved) return;
    if (!parent?.show || !parent.active) return;
    const gl = this.gl;
    const attribute = (name: string, buffer: WebGLBuffer, whole = false) => {
      const at = gl.getAttribLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(at);
      if (whole) gl.vertexAttribIPointer(at, 4, gl.UNSIGNED_SHORT, 0, 0);
      else gl.vertexAttribPointer(at, name === 'a_position' ? 3 : 4, gl.FLOAT, false, 0, 0);
    };
    attribute('a_position', buffers.position);
    attribute('a_joints', buffers.joints, true);
    attribute('a_weights', buffers.weights);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.indices);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, jointTexture);
    gl.uniformMatrix4fv(this.at('u_world'), false, parent.transform.modelMatrix);
    gl.uniform1i(this.at('u_own'), own);
    gl.uniform1uiv(this.at('u_carried'), carried);
    // As the engine makes them: 32-bit indices only for bigger meshes.
    gl.drawElements(gl.TRIANGLES, data.indices.length, data.vertices.length > 0xffff ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
  }

  private at(name: string): WebGLUniformLocation | null {
    if (!this.uniforms.has(name)) this.uniforms.set(name, this.gl.getUniformLocation(this.program!, name));
    return this.uniforms.get(name)!;
  }

  private build(): WebGLProgram | null {
    const gl = this.gl, program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, INFLUENCE_VS], [gl.FRAGMENT_SHADER, INFLUENCE_FS]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('[InfluencePainter] Cannot make the program', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }
    this.vao = gl.createVertexArray();
    return program;
  }
}
