/** A linked shader program that finds its uniforms by name. */
export class PreviewProgram {
  private readonly program: WebGLProgram;
  private readonly places = new Map<string, WebGLUniformLocation | null>();

  constructor(private readonly gl: WebGL2RenderingContext, vertex: string, fragment: string) {
    const program = (this.program = gl.createProgram()!);
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader compile failed.');
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Program link failed.');
  }

  use(): this {
    this.gl.useProgram(this.program);
    return this;
  }

  int(name: string, v: number): void {
    this.gl.uniform1i(this.at(name), v);
  }

  float(name: string, v: number): void {
    this.gl.uniform1f(this.at(name), v);
  }

  pair(name: string, x: number, y: number): void {
    this.gl.uniform2f(this.at(name), x, y);
  }

  vector(name: string, v: readonly number[]): void {
    if (v.length === 3) this.gl.uniform3fv(this.at(name), v);
    else this.gl.uniform4fv(this.at(name), v);
  }

  matrix(name: string, v: Float32List): void {
    this.gl.uniformMatrix4fv(this.at(name), false, v);
  }

  destroy(): void {
    this.gl.deleteProgram(this.program);
  }

  private at(name: string): WebGLUniformLocation | null {
    if (!this.places.has(name)) this.places.set(name, this.gl.getUniformLocation(this.program, name));
    return this.places.get(name)!;
  }
}
