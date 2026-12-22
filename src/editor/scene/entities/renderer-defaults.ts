import { EntityBehaviour, LitMaterial, LitShader, MeshRendererBehaviour } from 'omega-game-engine';

/** What a renderer added from the menu starts with, so that it draws once it has a mesh. */
export class RendererDefaults {
  /** A mesh renderer gets a plain white lit material (as the primitives have); others are left as they are. */
  static prepare(behaviour: EntityBehaviour, gl: WebGL2RenderingContext): void {
    if (behaviour.constructor !== MeshRendererBehaviour) return;
    const renderer = behaviour as MeshRendererBehaviour;
    if (!renderer.shader) renderer.shader = new LitShader(gl, new LitMaterial());
  }
}
