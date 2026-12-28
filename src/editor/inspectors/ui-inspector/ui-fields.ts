import { Color } from 'omega-game-engine';

/** One setting of an interface element, and the control it gets. Labels are catalog keys. */
interface FieldBase {
  key: string;
  label: string;
  hint?: string;
}
export interface UiNumberField extends FieldBase {
  kind: 'number';
  min?: number;
  max?: number;
  step: number;
}
export interface UiSliderField extends FieldBase {
  kind: 'slider';
  min: number;
  max: number;
  step: number;
}
/** Several numbers kept together: a point, or the four sides. */
export interface UiGroupField extends FieldBase {
  kind: 'group';
  parts: readonly string[];
  step: number;
  min?: number;
}
export interface UiChoiceField extends FieldBase {
  kind: 'choice';
  options: readonly { value: string | number; label: string }[];
}
export interface UiPlainField extends FieldBase {
  kind: 'switch' | 'color' | 'line' | 'lines' | 'font' | 'image';
}
export type UiField = UiNumberField | UiSliderField | UiGroupField | UiChoiceField | UiPlainField;

export interface UiSection {
  /** Null: at the top, without a title. */
  title: string | null;
  fields: readonly UiField[];
}

const snake = (key: string) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
/** Settings with the same name are the same thing wherever they are, unless they say otherwise. */
const label = (key: string) => `label.${snake(key)}`;
const plain = (kind: UiPlainField['kind']) => (key: string, hint?: string): UiPlainField => ({ kind, key, label: label(key), hint });
const on = plain('switch'), color = plain('color'), line = plain('line'), lines = plain('lines'), font = plain('font'), image = plain('image');
const num = (key: string, step = 1, min: number | undefined = 0, hint?: string): UiNumberField => ({ kind: 'number', key, label: label(key), step, min, hint });
const slide = (key: string, min: number, max: number, step: number, hint?: string): UiSliderField => ({ kind: 'slider', key, label: label(key), min, max, step, hint });
const point = (key: string, step = 1, min?: number, hint?: string): UiGroupField => ({ kind: 'group', key, label: label(key), parts: ['x', 'y'], step, min, hint });
const sides = (key: string, hint?: string): UiGroupField => ({ kind: 'group', key, label: label(key), parts: ['left', 'top', 'right', 'bottom'], step: 1, min: 0, hint });
const choice = (key: string, values: readonly (string | number)[], hint?: string): UiChoiceField => ({
  kind: 'choice', key, label: label(key), hint, options: values.map((value) => ({ value, label: `option.${snake(String(value))}` })),
});

const CONTROL: UiSection = {
  title: 'title.states',
  fields: [on('interactable', 'info.interactable'), color('hoverShade'), color('pressedShade'), slide('disabledOpacity', 0, 1, 0.01), on('blocksPointer', 'info.blocks_pointer')],
};
const textLook = (size: UiField): UiSection[] => [
  {
    title: null,
    fields: [lines('text'), font('font', 'info.font'), size, choice('weight', [300, 400, 500, 600, 700, 900]), on('italic'), color('color'), choice('align', ['left', 'center', 'right'])],
  },
];
const TEXT_EFFECTS = (step: number): UiSection => ({
  title: 'title.effects',
  fields: [num('outline', step), color('outlineColor'), on('shadow'), color('shadowColor'), point('shadowOffset', step), num('shadowBlur', step)],
});

/** What the inspector shows of each kind of interface behaviour, in order. */
export const UI_SECTIONS: Readonly<Record<string, readonly UiSection[]>> = {
  UiCanvas: [
    { title: null, fields: [choice('mode', ['screen', 'world'], 'info.mode'), num('order', 1, undefined, 'info.order'), on('modal', 'info.modal')] },
    { title: 'title.canvas_screen', fields: [choice('scaling', ['scale', 'constant'], 'info.scaling'), point('reference', 1, 1, 'info.reference'), slide('match', 0, 1, 0.01, 'info.match'), on('safeArea', 'info.safe_area')] },
    { title: 'title.canvas_world', fields: [point('worldSize', 1, 1), num('unitsPerMetre', 1, 1)] },
  ],
  UiPanel: [{ title: null, fields: [color('color'), choice('gradient', ['none', 'vertical', 'horizontal']), color('endColor', 'info.end_color'), num('radius'), num('border'), color('borderColor'), on('blocksPointer', 'info.blocks_pointer')] }],
  UiImage: [
    { title: null, fields: [image('texture'), color('color'), choice('fit', ['stretch', 'contain', 'cover', 'slice'], 'info.fit'), num('radius'), on('blocksPointer', 'info.blocks_pointer')] },
    { title: 'title.slices', fields: [sides('slice', 'info.slice'), num('sliceScale', 0.1, 0.01)] },
    { title: 'title.fill', fields: [choice('fill', ['none', 'left', 'right', 'top', 'bottom', 'clockwise', 'counterclockwise'], 'info.fill'), slide('amount', 0, 1, 0.01)] },
  ],
  UiText: [
    ...textLook(num('size', 1, 1)),
    { title: 'title.paragraph', fields: [choice('verticalAlign', ['top', 'middle', 'bottom']), on('wrap'), choice('overflow', ['visible', 'ellipsis']), num('minSize', 1, 0, 'info.min_size'), num('letterSpacing', 0.1, undefined), num('lineSpacing', 0.05), on('blocksPointer', 'info.blocks_pointer')] },
    TEXT_EFFECTS(0.5),
  ],
  TextBehaviour: [
    ...textLook(num('size', 0.05, 0.01, 'info.size_metres')),
    { title: 'title.paragraph', fields: [choice('verticalAlign', ['top', 'middle', 'bottom']), num('maxWidth', 0.1, 0, 'info.max_width'), num('letterSpacing', 0.01, undefined), num('lineSpacing', 0.05), on('faceCamera', 'info.face_camera')] },
    TEXT_EFFECTS(0.01),
  ],
  UiProgress: [{ title: null, fields: [num('value', 0.01), num('max', 0.1), choice('from', ['left', 'right', 'top', 'bottom']), color('trackColor'), color('fillColor'), num('radius'), num('inset'), slide('smooth', 0, 1, 0.01, 'info.smooth'), on('blocksPointer', 'info.blocks_pointer')] }],
  LoadingProgressBehaviour: [{ title: null, fields: [line('text', 'info.loading_text')] }],
  UiButton: [CONTROL],
  UiToggle: [{ title: null, fields: [on('on'), choice('look', ['check', 'switch']), line('group', 'info.group'), color('offColor'), color('onColor'), color('markColor'), num('radius')] }, CONTROL],
  UiSlider: [{ title: null, fields: [num('value', 0.01, undefined), num('min', 0.1, undefined), num('max', 0.1, undefined), num('step', 0.01, 0, 'info.step'), color('trackColor'), color('fillColor'), color('knobColor'), num('thickness')] }, CONTROL],
  UiInput: [{ title: null, fields: [line('value'), line('placeholder'), font('font', 'info.font'), num('size', 1, 1), color('color'), color('placeholderColor'), color('selectionColor'), num('padding'), num('maxLength', 1, 0, 'info.max_length'), on('password')] }, CONTROL],
  UiLayout: [{ title: null, fields: [choice('direction', ['row', 'column', 'grid']), num('gap'), sides('padding'), choice('align', ['start', 'center', 'end', 'stretch'], 'info.align'), choice('justify', ['start', 'center', 'end', 'between'], 'info.justify'), num('columns', 1, 0, 'info.columns'), point('cell', 1, 1, 'info.cell')] }],
  UiScroll: [{ title: null, fields: [on('vertical'), on('horizontal'), num('barSize'), color('barColor'), on('blocksPointer', 'info.blocks_pointer')] }],
  UiAppear: [{ title: null, fields: [num('duration', 0.05), num('delay', 0.05), choice('ease', ['linear', 'easeIn', 'easeOut', 'easeInOut', 'back', 'bounce']), on('fade'), point('offset'), num('scale', 0.05)] }],
  UiRect: [{ title: 'title.in_layout', fields: [on('fitWidth', 'info.fit_width'), on('fitHeight', 'info.fit_height'), num('grow', 1, 0, 'info.grow'), on('ignoreLayout', 'info.ignore_layout')] }],
};

/** Reads and writes settings as the inspector's inputs take them. */
export class UiFields {
  /** A number without the noise of 32 bits: 0.30000001 → 0.3. */
  static round(value: unknown): number {
    return typeof value === 'number' ? Math.round(value * 1e4) / 1e4 : 0;
  }

  static hex(color: Color): string {
    return '#' + [color.r, color.g, color.b].map((v) => Math.round(Math.min(Math.max(v, 0), 1) * 255).toString(16).padStart(2, '0')).join('');
  }

  /** Changes a colour and keeps how see-through it is. */
  static setHex(color: Color, hex: string): void {
    const n = parseInt(hex.slice(1), 16);
    if (Number.isFinite(n)) color.set(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, color.a);
  }

  /** A number typed in a field, within what it takes; null when it is not one. */
  static parse(text: string, min?: number): number | null {
    const value = text.trim() === '' ? NaN : Number(text);
    return Number.isFinite(value) ? Math.max(min ?? -Infinity, value) : null;
  }
}
