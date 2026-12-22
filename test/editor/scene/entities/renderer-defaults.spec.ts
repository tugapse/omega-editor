import { EntityBehaviour, LitMaterial, LitShader, MeshRendererBehaviour } from 'omega-game-engine';
import { RendererDefaults } from 'src/editor/scene/entities/renderer-defaults';

describe('RendererDefaults', () => {
  const gl = document.createElement('canvas').getContext('webgl2')!;

  it('gives a new mesh renderer a lit material, so it draws once it has a mesh', () => {
    const renderer = new MeshRendererBehaviour(gl);
    RendererDefaults.prepare(renderer, gl);
    expect(renderer.shader).toBeInstanceOf(LitShader);
  });

  it('leaves other behaviours and a renderer that has a shader alone', () => {
    const renderer = new MeshRendererBehaviour(gl);
    const shader = new LitShader(gl, new LitMaterial());
    renderer.shader = shader;
    RendererDefaults.prepare(renderer, gl);
    expect(renderer.shader).toBe(shader);
    const other = new EntityBehaviour();
    RendererDefaults.prepare(other, gl);
    expect((other as any).shader).toBeUndefined();
  });
});
