import { UiKind } from 'omega-game-engine';

/** What can be added to an interface. Labels are catalog keys of `editor.ui_kinds`. */
export interface UiKindEntry {
  kind: UiKind;
  labelKey: string;
  infoKey: string;
  icon: string;
}

const entry = (kind: UiKind, icon: string): UiKindEntry => ({ kind, icon, labelKey: `label.${kind}`, infoKey: `info.${kind}` });

export const UI_KINDS: readonly UiKindEntry[] = [
  entry('panel', 'fa-square'),
  entry('text', 'fa-font'),
  entry('image', 'fa-image'),
  entry('button', 'fa-hand-pointer'),
  entry('toggle', 'fa-toggle-on'),
  entry('slider', 'fa-sliders'),
  entry('progress', 'fa-battery-half'),
  entry('input', 'fa-i-cursor'),
  entry('layout', 'fa-table-cells-large'),
  entry('scroll', 'fa-scroll'),
];
