import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { portSize } from '../../model/port-types';
import { tr } from '../../shader-graph.i18n';
import { IMPLICIT_INPUTS, UserImplicit, UserPort, UserPortType } from '../user-node';
import { USER_PORTS_MAX } from '../user-node-file';

/**
 * The inputs or the outputs of a user node: id (the GLSL name), name, type and,
 * for inputs, the value when nothing is linked or the mesh value it takes.
 */
@Component({
  selector: 'editor-user-node-ports',
  templateUrl: './user-node-ports.html',
  styleUrl: './user-node-ports.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserNodePorts {
  protected readonly tr = tr;
  readonly ports = input.required<readonly UserPort[]>();
  /** Inputs (with defaults and textures) or outputs. */
  readonly inputs = input(false);
  readonly changed = output<UserPort[]>();

  protected readonly implicits = Object.keys(IMPLICIT_INPUTS) as UserImplicit[];
  protected readonly max = USER_PORTS_MAX;

  protected types(): readonly UserPortType[] {
    return this.inputs() ? ['float', 'vec2', 'vec3', 'vec4', 'texture'] : ['float', 'vec2', 'vec3', 'vec4'];
  }

  protected numbers(port: UserPort): number[] {
    return Array.from({ length: portSize(port.type) }, (_, k) => port.default?.[k] ?? 0);
  }

  protected add(): void {
    const taken = new Set(this.ports().map((p) => p.id));
    let n = this.ports().length + 1, id = this.inputs() ? `in${n}` : `out${n}`;
    while (taken.has(id)) id = this.inputs() ? `in${++n}` : `out${++n}`;
    this.changed.emit([...this.ports(), { id, name: id, type: 'float', ...(this.inputs() ? { default: [0] } : {}) }]);
  }

  protected remove(index: number): void {
    this.changed.emit(this.ports().filter((_, k) => k !== index));
  }

  protected move(index: number, by: number): void {
    const list = [...this.ports()];
    const to = index + by;
    if (to < 0 || to >= list.length) return;
    [list[index], list[to]] = [list[to]!, list[index]!];
    this.changed.emit(list);
  }

  protected setText(index: number, key: 'id' | 'name', value: string): void {
    this.update(index, { [key]: value.trim() });
  }

  protected setType(index: number, type: UserPortType): void {
    const port = this.ports()[index]!;
    const next: UserPort = { id: port.id, name: port.name, type };
    if (this.inputs() && type !== 'texture') {
      if (port.implicit) next.implicit = port.implicit;
      next.default = Array.from({ length: portSize(type) }, (_, k) => port.default?.[k] ?? 0);
    }
    this.replace(index, next);
  }

  protected setImplicit(index: number, value: string): void {
    const port = { ...this.ports()[index]! };
    if (value) port.implicit = value as UserImplicit;
    else delete port.implicit;
    this.replace(index, port);
  }

  protected setNumber(index: number, k: number, value: string): void {
    const port = this.ports()[index]!;
    const numbers = this.numbers(port);
    const n = Number(value);
    numbers[k] = Number.isFinite(n) ? n : 0;
    this.update(index, { default: numbers });
  }

  private update(index: number, change: Partial<UserPort>): void {
    this.replace(index, { ...this.ports()[index]!, ...change });
  }

  private replace(index: number, port: UserPort): void {
    this.changed.emit(this.ports().map((p, k) => (k === index ? port : p)));
  }
}
