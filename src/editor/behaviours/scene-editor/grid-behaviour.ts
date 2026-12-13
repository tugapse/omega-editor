import { vec3 } from 'gl-matrix';
import {
  Color,
  ColorMaterial,
  DephFunction,
  Mesh,
  MeshData,
  RendererBehaviour,
  RenderLayer,
  SceneEntityBehaviour,
  Shader,
  Vector3,
} from 'omega-game-engine';

export class EditorGridBehaviour extends RendererBehaviour {
  public gridColor: Color = new Color(0.31, 0.31, 0.48);
  public gridLineWidt = 1.0;
  /** The ground (XZ) in 3D; the XY plane the 2D view faces. */
  public plane: 'xz' | 'xy' = 'xz';

  constructor(gl: WebGL2RenderingContext) {
    super(gl);
    const material = new ColorMaterial();
    this.shader = new Shader(this._gl, material);
    this.shader.initialize();
    this.dephMode = DephFunction.Less;
    this.renderLayer = RenderLayer.POST_SCENE;
    this.createMesh();
    this._gl.lineWidth(10.0);
    this.active = false;
  }

  protected createMesh() {
    this.mesh = new Mesh();
    this.mesh.meshData = new MeshData([]);
  }

  protected createGridVertices() {
    const vertices: vec3[] = [];
    return vertices;
  }

  override draw(): void {
    if (!this.shader?._shaderProgram || !this.active) return;
    if (!this._initialized) {
      this.initialize();
    }
    const count = 10;
    this.shader.use();
    this.shader.material.color.set(...this.gridColor.toVec4());
    this.drawHorizontalLines(count);
    this.drawVerticalLines(count);
    this.shader.release();
  }

  protected drawVerticalLines(count: number = 10) {
    let fromV = new Vector3();
    let toV = new Vector3();

    for (let x = -count; x <= count; x++) {
      this.setPoint(fromV, x, -count);
      this.setPoint(toV, x, count);
      this.drawLine(fromV, toV);
    }
  }

  protected drawHorizontalLines(count: number = 10) {
    let fromH = new Vector3();
    let toH = new Vector3();
    for (let z = -count; z <= count; z++) {
      this.setPoint(fromH, -count, z);
      this.setPoint(toH, count, z);
      this.drawLine(fromH, toH);
    }
  }

  /** A grid point from its two in-plane coordinates. */
  private setPoint(out: Vector3, u: number, v: number) {
    if (this.plane === 'xy') out.set(u, v, 0);
    else out.set(u, 0, v);
  }
}
