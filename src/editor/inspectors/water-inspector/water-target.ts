import { WaterBehaviour, WaterReflection } from 'omega-game-engine';
import { BehaviourTarget } from '../settings/behaviour-target';

/** The reflection's colour a water starts with: the sky is not tinted, and a single colour is a sky's. */
const REFLECTION_COLORS: Record<WaterReflection, [number, number, number]> = { scene: [1, 1, 1], sky: [1, 1, 1], color: [0.66, 0.8, 0.92] };

/** A sheet of water's settings. */
export class WaterTarget extends BehaviourTarget<WaterBehaviour> {
  override set(at: string, value: number | boolean | string): void {
    if (at === 'reflectionSource') this.tint(value as WaterReflection);
    super.set(at, value);
  }

  /** A reflection colour nobody chose becomes the one of what the water will mirror. */
  private tint(to: WaterReflection): void {
    const { reflectionColor: color, reflectionSource } = this.behaviour, before = REFLECTION_COLORS[reflectionSource];
    if ([color.r, color.g, color.b].every((v, i) => Math.abs(v - before[i]) < 0.005)) color.set(...REFLECTION_COLORS[to], 1);
  }
}
