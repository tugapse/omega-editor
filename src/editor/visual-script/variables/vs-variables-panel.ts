import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { ScriptVariable, VsDataType, VsValue } from '../model/vs-types';
import { VisualScriptState } from '../state/visual-script.state';
import { tr } from '../visual-script.i18n';

export interface SpawnVariableNode {
  kind: 'get' | 'set';
  variableId: string;
}

const VARIABLE_TYPES: readonly Exclude<VsDataType, 'any'>[] = ['number', 'boolean', 'string', 'vec2', 'vec3', 'color', 'entity'];

/** Left panel of VisualScriptWindow: declare script variables, Inspector attributes, and spawn Get/Set nodes. */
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
  protected readonly expanded = signal<string | null>(null);

  readonly spawn = output<SpawnVariableNode>();

  protected add(): void {
    this.state.addVariable('number', true);
  }

  protected toggleAttrs(id: string): void {
    this.expanded.update((cur) => (cur === id ? null : id));
  }

  protected hasAttrs(v: ScriptVariable): boolean {
    return Boolean(v.header || v.tooltip || v.range || v.space || v.readOnly || v.hidden);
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

  protected setOptionalText(id: string, key: 'header' | 'tooltip', raw: string): void {
    const val = raw.trim();
    this.state.updateVariable(id, { [key]: val || undefined });
  }

  protected setSpace(id: string, raw: string): void {
    const n = Number(raw);
    this.state.updateVariable(id, { space: Number.isFinite(n) && n > 0 ? n : undefined });
  }

  protected toggleRange(v: ScriptVariable, enabled: boolean): void {
    this.state.updateVariable(v.id, { range: enabled ? { min: 0, max: 100, step: 1 } : undefined });
  }

  protected setRangeField(v: ScriptVariable, field: 'min' | 'max' | 'step', raw: string): void {
    if (!v.range) return;
    const n = Number(raw);
    if (!Number.isFinite(n)) return;
    if (field === 'step' && n <= 0) {
      const { step: _s, ...rest } = v.range;
      this.state.updateVariable(v.id, { range: rest });
      return;
    }
    this.state.updateVariable(v.id, { range: { ...v.range, [field]: n } });
  }
}
