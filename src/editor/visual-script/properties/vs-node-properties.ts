import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { VsPortType, VsValue, defaultValueFor, isExecType } from '../model/vs-types';
import { vsNodeDescription, vsNodeLabel } from '../nodes/vs-node-description';
import { VsPortDef } from '../nodes/vs-node-definition';
import { VsNodeRegistry } from '../nodes/vs-node-registry';
import { VisualScriptState } from '../state/visual-script.state';
import { tr } from '../visual-script.i18n';

interface InputField {
  port: VsPortDef;
  value: VsValue;
}

/** Right-panel inspector for the selected Visual Script node and compiler problems. */
@Component({
  selector: 'editor-vs-node-properties',
  templateUrl: './vs-node-properties.html',
  styleUrl: './vs-node-properties.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VsNodeProperties {
  protected readonly tr = tr;
  protected readonly label = vsNodeLabel;
  protected readonly description = vsNodeDescription;
  protected readonly state = inject(VisualScriptState);

  protected readonly node = this.state.selectedNode;
  protected readonly def = computed(() => {
    const node = this.node();
    return node ? VsNodeRegistry.forNode(node, this.state.graph()) ?? null : null;
  });

  protected readonly settings = computed(() => this.def()?.settings ?? []);

  protected readonly inputs = computed<InputField[]>(() => {
    const node = this.node(), def = this.def();
    if (!node || !def) return [];
    const linked = new Set(this.state.graph().links.filter((l) => l.to.node === node.id).map((l) => l.to.port));
    return def.inputs
      .filter((p) => !linked.has(p.id) && !isExecType(p.type) && p.type !== 'entity' && p.type !== 'behaviour' && p.type !== 'list' && p.type !== 'any')
      .map((port) => {
        const own = node.values[port.id];
        return { port, value: own !== undefined ? own : (port.default ?? defaultValueFor(port.type as any)) };
      });
  });

  protected readonly problems = computed(() =>
    this.state.result().problems.map((p) => ({ nodeId: p.nodeId, text: tr(`error.${p.code}`, p.args) })),
  );

  protected text(id: string, fallback: VsValue): string {
    const own = this.node()?.values[id];
    return String(own !== undefined ? own : fallback);
  }

  protected bool(id: string, fallback: VsValue): boolean {
    const own = this.node()?.values[id];
    return (own !== undefined ? own : fallback) === true;
  }

  protected set(key: string, value: VsValue): void {
    const node = this.node();
    if (node) this.state.setValue(node.id, key, value);
  }

  protected sizeOf(type: VsPortType): number {
    return type === 'vec3' ? 3 : type === 'vec2' ? 2 : 1;
  }

  protected asString(v: VsValue): string {
    return typeof v === 'string' ? v : '';
  }

  protected asNumbers(v: VsValue, size: number): number[] {
    const arr = Array.isArray(v) ? v : [0];
    return Array.from({ length: size }, (_, i) => arr[i] ?? 0);
  }

  protected setNumber(key: string, current: VsValue, size: number, index: number, raw: string): void {
    const n = Number(raw);
    if (!Number.isFinite(n)) return;
    const next = this.asNumbers(current, size);
    next[index] = n;
    this.set(key, next);
  }

  protected selectNode(id: string | null): void {
    if (id) this.state.select(id, false);
  }
}
