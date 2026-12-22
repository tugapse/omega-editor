import { FieldSpec, getInspectorSpec, InspectorRange } from 'omega-game-engine';
import { SettingNumber } from '../settings/setting-fields';
import { InspectorTexts, TextLookup } from './inspector-texts';

/** What the generic inspector knows of a field before its spec: its key, kind and value. */
export interface InspectedProperty {
  key: string;
  type: string;
  value?: unknown;
  property?: unknown;
}

/** One field as the generic inspector shows it, with what its attributes ask for. */
export interface InspectorRow<P extends InspectedProperty = InspectedProperty> {
  item: P;
  label: string;
  tooltip: string;
  /** A paragraph before the field. */
  description: string;
  /** The title of the section this field opens (its first field). */
  header: string;
  /** Space before the field, in pixels. */
  space: number;
  readOnly: boolean;
  /** The field as a slider, when it has a range. */
  slider: SettingNumber | null;
  min?: number;
  max?: number;
}

export interface InspectorLayout<P extends InspectedProperty = InspectedProperty> {
  /** The paragraph under the inspector's title. */
  description: string;
  rows: InspectorRow<P>[];
}

/** The gap `@space()` leaves without a size. */
export const DEFAULT_SPACE = 8;

/** Turns a class's inspector spec into the rows of the generic inspector. Pure. */
export class InspectorLayouts {
  /**
   * @param target The object inspected; its class (and parents) carry the spec.
   * @param properties Its fields, in their declared order, as the generic inspector found them.
   */
  static of<P extends InspectedProperty>(target: object, properties: readonly P[], lookup?: TextLookup): InspectorLayout<P> {
    const spec = getInspectorSpec(target);
    const texts = new InspectorTexts(spec.namespace, lookup);
    // A field is in the section its header names, or in the one of the field declared before it;
    // the sections keep the order they first appear in, and each sorts its own fields.
    const sections = new Map<string, { item: P; field: FieldSpec | undefined; index: number }[]>();
    let section = '';
    properties.forEach((item, index) => {
      const field = spec.fields[item.key];
      if (field?.header) section = field.header;
      if (field?.hidden) return;
      const list = sections.get(section) ?? [];
      list.push({ item, field, index });
      sections.set(section, list);
    });
    const rows: InspectorRow<P>[] = [];
    for (const [title, list] of sections) {
      list.sort((a, b) => InspectorLayouts.rank(a.field, a.index) - InspectorLayouts.rank(b.field, b.index) || a.index - b.index);
      list.forEach(({ item, field }, i) => rows.push(InspectorLayouts.row(item, field, texts, i === 0 && title ? texts.header(title) : '')));
    }
    return { description: texts.classDescription(spec.description), rows };
  }

  /** Fields with an order come first in their section, by it; the rest keep their place after them. */
  private static rank(field: FieldSpec | undefined, index: number): number {
    return field?.order !== undefined ? field.order - 1e9 : index;
  }

  private static row<P extends InspectedProperty>(source: P, field: FieldSpec | undefined, texts: InspectorTexts, header: string): InspectorRow<P> {
    const item = field?.enum ? { ...source, type: 'enum', property: InspectorLayouts.enumItems(field.enum, texts) } : source;
    const label = texts.label(source.key, field);
    const tooltip = texts.tooltip(source.key, field);
    const numeric = typeof source.value === 'number';
    const range = numeric && field?.range ? field.range : null;
    const unit = numeric ? field?.unit ?? '' : '';
    return {
      item,
      label: unit && !range ? `${label} (${unit})` : label,
      tooltip,
      description: texts.description(source.key, field),
      header,
      space: field?.space === true ? DEFAULT_SPACE : field?.space ?? 0,
      readOnly: !!field?.readOnly,
      slider: range ? InspectorLayouts.slider(source.key, label, tooltip, range, unit) : null,
      min: range ? range.min : field?.min,
      max: range ? range.max : field?.max,
    };
  }

  private static slider(at: string, label: string, hint: string, range: InspectorRange, unit: string): SettingNumber {
    return { kind: 'number', at, label, hint: hint || undefined, min: range.min, max: range.max, step: range.step ?? InspectorLayouts.step(range), unit };
  }

  /** About a hundred steps over the span, rounded to a power of ten. */
  static step(range: InspectorRange): number {
    const span = Math.abs(range.max - range.min);
    return span > 0 ? Math.pow(10, Math.floor(Math.log10(span / 100))) : 1;
  }

  /** An enum's names and values for a dropdown (a numeric enum's reverse names left out). */
  static enumItems(values: Record<string, string | number>, texts?: InspectorTexts): { key: string; value: string | number }[] {
    return Object.keys(values)
      .filter((k) => Number.isNaN(+k))
      .map((name) => ({ key: texts ? texts.option(name) : name, value: values[name] }));
  }

  /** A typed number kept inside the row's ends. */
  static clamp(row: InspectorRow, value: unknown): unknown {
    if (typeof value !== 'number') return value;
    return Math.min(row.max ?? Infinity, Math.max(row.min ?? -Infinity, value));
  }
}
