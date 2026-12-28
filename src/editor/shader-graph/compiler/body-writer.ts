import { PortType } from '../model/graph-types';
import { glslType } from '../model/port-types';

/** A stage of the shader. */
export type Stage = 'vertex' | 'fragment';

/** The statements and declarations being written, each kept with the node that wrote it. */
export class BodyWriter {
  private readonly lines: { node: string; text: string; only?: Stage }[] = [];
  private readonly declared = new Map<string, { glsl: string; nodes: Set<string>; only?: Stage }>();
  private node = '';
  private count = 0;
  private handed = 0;

  /** The node whose GLSL comes next. */
  at(nodeId: string): void {
    this.node = nodeId;
  }

  temp(type: PortType, expr: string): string {
    const name = `t${this.count++}`;
    this.line(`${glslType(type)} ${name} = ${expr};`);
    return name;
  }

  /** @param only The one stage that has it, when not both. */
  line(statement: string, only?: Stage): void {
    this.lines.push({ node: this.node, text: statement, only });
  }

  declare(key: string, glsl: string, only?: Stage): void {
    const known = this.declared.get(key);
    if (known) known.nodes.add(this.node);
    else this.declared.set(key, { glsl, nodes: new Set([this.node]), only });
  }

  /** A value the vertices write and the pixels read, blended between them; each stage reads it by its name. */
  interpolate(type: PortType, expr: string): string {
    const name = `v_graph${this.handed++}`;
    this.declare(`${name} out`, `out ${glslType(type)} ${name};`, 'vertex');
    this.declare(`${name} in`, `in ${glslType(type)} ${name};`, 'fragment');
    this.line(`${name} = ${expr};`, 'vertex');
    return name;
  }

  /** The declarations the nodes of a stage asked for. */
  declarations(stage: Stage, nodes: ReadonlySet<string>): string[] {
    return [...this.declared.values()]
      .filter((d) => (d.only ?? stage) === stage && [...d.nodes].some((n) => nodes.has(n)))
      .map((d) => d.glsl);
  }

  /** The statements of a stage's nodes, then some of its own. */
  body(stage: Stage, nodes: ReadonlySet<string>, after: readonly string[] = []): string {
    const own = this.lines.filter((l) => (l.only ?? stage) === stage && nodes.has(l.node)).map((l) => l.text);
    return [...own, ...after].map((l) => `    ${l}`).join('\n');
  }
}
