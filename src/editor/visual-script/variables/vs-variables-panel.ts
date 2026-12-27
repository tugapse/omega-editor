import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { ScriptVariable, VsDataType, VsValue } from '../model/vs-types';
import { VisualScriptState } from '../state/visual-script.state';
import { tr } from '../visual-script.i18n';

export interface SpawnVariableNode {
  kind: 'get' | 'set';
  variableId: string;
}

const VARIABLE_TYPES: readonly Exclude<VsDataType, 'any'>[] = ['number', 'boolean', 'string', 'vec2', 'vec3', 'color', 'entity'];

/** Left panel of VisualScriptWindow: declare script variables and spawn Get/Set nodes. */
@Component({
  selector: 'editor-vs-variables-panel',
  templateUrl: './vs-variables-panel.html',
  styleUrl: './vs-variables-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VsVariablesPanel {
  protected readonly tr = tr;
  protected readonly state = inject(VisualScriptState);
  protected readonly types = VARIABLE_TYPES;

  readonly spawn = output<SpawnVariableNode>();

  protected add(): void {
    this.state.addVariable('number', true);
  }

  protected rename(id: string, raw: string): void {
    const name = raw.trim();
    if (name) this.state.updateVariable(id, { name });
  }

  protected setType(id: string, raw: string): void {
    if (VARIABLE_TYPES.includes(raw as Exclude<VsDataType, 'any'>)) {
      this.state.updateVariable(id, { type: raw as Exclude<VsDataType, 'any'> });
    }
  }

  protected sizeOf(type: ScriptVariable['type']): number {
    return type === 'vec3' ? 3 : type === 'vec2' ? 2 : 1;
  }

  protected asString(v: VsValue): string {
    return typeof v === 'string' ? v : '';
  }

  protected asNumbers(v: VsValue, size: number): number[] {
    const arr = Array.isArray(v) ? v : [0];
    return Array.from({ length: size }, (_, i) => arr[i] ?? 0);
  }

  protected setNumber(v: ScriptVariable, index: number, raw: string): void {
    const n = Number(raw);
    if (!Number.isFinite(n)) return;
    const next = this.asNumbers(v.defaultValue, this.sizeOf(v.type));
    next[index] = n;
    this.state.updateVariable(v.id, { defaultValue: next });
  }
}
