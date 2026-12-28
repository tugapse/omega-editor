import { GraphProperty, GraphPropertyControl, GraphPropertyType } from 'omega-game-engine';
import { NodeValue, PortType } from '../model/graph-types';
import { glslType, isSampler, portSize } from '../model/port-types';

/** The uniform name for a property name: "Tint Color" → "p_tint_color". */
export function uniformName(name: string, taken: ReadonlySet<string>): string {
  const base = `p_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'property'}`;
  let candidate = base;
  for (let n = 2; taken.has(candidate); n++) candidate = `${base}_${n}`;
  return candidate;
}

/** A property's default, made to fit its type. */
export function propertyDefault(kind: PortType | 'color', value: NodeValue): number[] | string {
  if (isSampler(kind)) return typeof value === 'string' ? value : '';
  const size = kind === 'color' ? 4 : portSize(kind as PortType);
  const numbers = Array.isArray(value) ? value : [];
  return Array.from({ length: size }, (_, i) => (Number.isFinite(numbers[i]) ? numbers[i]! : kind === 'color' ? 1 : 0));
}

/** The graph's properties, one uniform per name. */
export class PropertyTable {
  private readonly byName = new Map<string, GraphProperty>();
  private readonly uniforms = new Set<string>();

  /**
   * The uniform of a property, made the first time its name is seen.
   * @returns The uniform, or null when the name already has another type.
   */
  use(name: string, kind: PortType | 'color', value: NodeValue, control?: GraphPropertyControl): string | null {
    const known = this.byName.get(name);
    if (known) {
      if (control) known.control ??= control;
      return known.type === kind ? known.uniform : null;
    }
    const uniform = uniformName(name, this.uniforms);
    this.uniforms.add(uniform);
    this.byName.set(name, { name, uniform, type: kind as GraphPropertyType, default: propertyDefault(kind, value), ...(control ? { control } : {}) });
    return uniform;
  }

  /** The properties in the order they were first used. */
  list(): GraphProperty[] {
    return [...this.byName.values()];
  }

  /** Their uniform declarations. */
  declarations(): string[] {
    return this.list().map((p) => `uniform ${p.type === 'color' ? 'vec4' : glslType(p.type)} ${p.uniform};`);
  }
}
