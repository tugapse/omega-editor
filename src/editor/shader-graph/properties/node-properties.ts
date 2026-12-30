import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { TextureRefs } from '@editor/assets/texture-refs';
import { slotTakes } from '@editor/inspectors/asset-slot/asset-slot-kinds';
import { isSampler } from '../model/port-types';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { NodeRegistry } from '../nodes/node-registry';
import { GradientField } from '@editor/shared/gradient-field/gradient-field';
import { PortDef, SettingDef } from '../nodes/node-definition';
import { nodeDescription, nodeLabel, portLabel } from '../nodes/node-description';
import { NodeValue } from '../model/graph-types';
import { settingOf } from '../compiler/graph-compiler';
import { visibleInputs } from '../canvas/node-layout';
import { ShaderGraphState } from '../state/shader-graph.state';
import { tr } from '../shader-graph.i18n';
import { colorToHex, hexToColor } from '@editor/shared/color-hex';
import { HdrColorEdits, clampSdrColor } from '@editor/shared/hdr-color';

/** A texture a property may default to. */
export interface TextureOption {
  uri: string;
  name: string;
}

/** The built-in textures, by URI and the key of their name. */
const BUILTINS: readonly { uri: string; key: string }[] = [
  { uri: 'builtin://white', key: 'option.texture_white' },
  { uri: 'builtin://black', key: 'option.texture_black' },
  { uri: 'builtin://normal', key: 'option.texture_normal' },
];

/** An unlinked input the panel edits. */
interface InputField {
  port: PortDef;
  numbers: number[];
  dynamic: boolean;
}

/**
 * The selected node's settings and the values of its unlinked inputs, and
 * the graph's problems below them.
 */
@Component({
  selector: 'editor-node-properties',
  imports: [GradientField],
  templateUrl: './node-properties.html',
  styleUrl: './node-properties.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NodeProperties {
  protected readonly tr = tr;
  protected readonly label = nodeLabel;
  protected readonly description = nodeDescription;
  protected readonly portName = portLabel;
  protected readonly state = inject(ShaderGraphState);
  private readonly explorer = inject(AssetsExplorerService);
  /** The project's cubemaps, for cubemap settings. */
  protected readonly cubemaps = computed(() => this.explorer.files().filter((f) => slotTakes('cubemap', f)).map((f) => ({ uri: TextureRefs.uri(f.id), name: f.path })));
  /** The project's images, for texture settings. */
  readonly images = input<readonly TextureOption[]>([]);

  protected readonly node = this.state.selectedNode;
  protected readonly def = computed(() => {
    const node = this.node();
    return node ? NodeRegistry.forNode(node) ?? null : null;
  });

  protected readonly settings = computed(() => this.def()?.settings ?? []);

  protected readonly inputs = computed<InputField[]>(() => {
    const node = this.node(), def = this.def();
    if (!node || !def) return [];
    const linked = new Set(this.state.graph().links.filter((l) => l.to.node === node.id).map((l) => l.to.port));
    return visibleInputs(node, def)
      .filter((p) => !linked.has(p.id) && !p.implicit && !isSampler(p.type))
      .map((port) => {
        const own = node.values[port.id];
        const numbers = Array.isArray(own) ? own : [...(port.default ?? [0])];
        return { port, numbers, dynamic: port.type === 'dynamic' };
      });
  });

  protected readonly builtins = BUILTINS;
  private readonly hdr = new HdrColorEdits();

  protected readonly problems = computed(() => this.state.result().problems.map((p) => ({
    nodeId: p.nodeId,
    text: tr(`error.${p.code}`, p.args),
  })));

  protected setting(def: SettingDef): NodeValue {
    return settingOf(this.node()!, this.def()!, def.id);
  }

  protected numbers(def: SettingDef): number[] {
    const value = this.setting(def);
    return Array.isArray(value) ? value : [];
  }

  protected text(def: SettingDef): string {
    return String(this.setting(def));
  }

  protected isHdrColor(): boolean {
    return this.node()?.values['mode'] === 'hdr';
  }

  /** The colour of an unlinked input, for its picker. */
  protected hex(numbers: readonly number[]): string {
    return colorToHex(numbers);
  }

  /** The colour of a setting, for its picker. */
  protected settingHex(key: string, numbers: readonly number[]): string {
    return this.isHdrColor() ? this.hdr.hex(this.hdrKey(key), numbers) : colorToHex(numbers);
  }

  protected intensity(key: string, numbers: readonly number[]): number {
    return this.hdr.intensity(this.hdrKey(key), numbers);
  }

  private hdrKey(key: string): string {
    return `${this.node()?.id}:${key}`;
  }

  protected set(key: string, value: NodeValue): void {
    const node = this.node();
    if (!node) return;
    this.state.setValue(node.id, key, value);
    // Leaving HDR mode clamps RGB back to 0..1 so the colour matches the picker.
    if (key === 'mode' && value === 'default' && Array.isArray(node.values['value'])) {
      this.state.setValue(node.id, 'value', clampSdrColor(node.values['value']));
    }
  }

  protected setNumber(key: string, numbers: readonly number[], index: number, raw: string): void {
    const n = Number(raw);
    if (!Number.isFinite(n)) return;
    const next = [...numbers];
    next[index] = n;
    this.set(key, next);
  }

  protected setHex(key: string, numbers: readonly number[], hex: string): void {
    this.set(key, this.isHdrColor() ? this.hdr.withHex(this.hdrKey(key), numbers, hex) : hexToColor(hex, numbers[3] ?? 1));
  }

  protected setIntensity(key: string, numbers: readonly number[], raw: string): void {
    const next = this.hdr.withIntensity(this.hdrKey(key), numbers, raw);
    if (next) this.set(key, next);
  }

  /** A colour picked for an unlinked input, with as many numbers as it takes. */
  protected setColorInput(field: InputField, hex: string): void {
    this.set(field.port.id, hexToColor(hex, field.numbers[3] ?? 1).slice(0, field.numbers.length));
  }

  /** Makes a dynamic input's value as wide as asked, keeping its numbers. */
  protected setSize(field: InputField, raw: string): void {
    const size = Number(raw);
    this.set(field.port.id, Array.from({ length: size }, (_, i) => field.numbers[i] ?? field.numbers[0] ?? 0));
  }

  protected selectNode(id: string | null): void {
    if (id) this.state.select(id, false);
  }
}
