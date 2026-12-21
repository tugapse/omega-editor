/**
 * @fileoverview The globals a graph reads: values the game sets for every
 * graph (the engine's ShaderGlobals), one uniform per name.
 */
import { GraphGlobal } from 'omega-game-engine';
import { NodeValue } from '../model/graph-types';
import { portSize } from '../model/port-types';

export type GlobalType = GraphGlobal['type'];

/** The uniform name for a global's name: "playerPos" → "g_playerpos". */
export function globalUniform(name: string, taken: ReadonlySet<string>): string {
  const base = `g_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'global'}`;
  let candidate = base;
  for (let n = 2; taken.has(candidate); n++) candidate = `${base}_${n}`;
  return candidate;
}

/** The graph's globals, by the name the game sets. */
export class GlobalTable {
  private readonly byName = new Map<string, GraphGlobal>();
  private readonly uniforms = new Set<string>();

  /**
   * The uniform of a global, made the first time its name is seen.
   * @returns The uniform, or null when the name already has another type.
   */
  use(name: string, type: GlobalType, value: NodeValue): string | null {
    const known = this.byName.get(name);
    if (known) return known.type === type ? known.uniform : null;
    const uniform = globalUniform(name, this.uniforms);
    this.uniforms.add(uniform);
    const numbers = Array.isArray(value) ? value : [];
    const fallback = (i: number) => (Number.isFinite(numbers[i]) ? numbers[i]! : 0);
    this.byName.set(name, { name, uniform, type, default: Array.from({ length: portSize(type) }, (_, i) => fallback(i)) });
    return uniform;
  }

  list(): GraphGlobal[] {
    return [...this.byName.values()];
  }

  declarations(): string[] {
    return this.list().map((g) => `uniform ${g.type} ${g.uniform};`);
  }
}
