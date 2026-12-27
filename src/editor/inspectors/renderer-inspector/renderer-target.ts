import { MeshRendererBehaviour } from 'omega-game-engine';
import { BehaviourTarget } from '../settings/behaviour-target';

/** A renderer's settings. Its shader is compiled again when one of its files changes. */
export class RendererTarget extends BehaviourTarget<MeshRendererBehaviour> {
  override set(at: string, value: number | boolean | string | object): void {
    super.set(at, value);
    if (at === 'shader.fragUri' || at === 'shader.vertexUri') this.behaviour.shader?.recompile();
  }
}
