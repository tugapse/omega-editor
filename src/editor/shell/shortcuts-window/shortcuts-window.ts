import { ChangeDetectionStrategy, Component } from '@angular/core';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.shortcuts_window');

interface Shortcut {
  label: string;
  /** Each way to do it, as the keys pressed together. */
  keys: string[][];
}

interface ShortcutGroup {
  title: string;
  shortcuts: Shortcut[];
}

/** Help ▸ Keyboard Shortcuts: what the keys do, by place. */
@Component({
  selector: 'editor-shortcuts-window',
  templateUrl: './shortcuts-window.html',
  styleUrl: './shortcuts-window.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShortcutsWindow {
  protected readonly groups: ShortcutGroup[] = [
    {
      title: tr('title.general'),
      shortcuts: [
        { label: tr('label.save'), keys: [['Ctrl', 'S']] },
        { label: tr('label.undo'), keys: [['Ctrl', 'Z']] },
        { label: tr('label.redo'), keys: [['Ctrl', 'Y'], ['Ctrl', 'Shift', 'Z']] },
        { label: tr('label.play'), keys: [['Ctrl', 'P']] },
        { label: tr('label.stop'), keys: [['Ctrl', 'O']] },
        { label: tr('label.viewport_only'), keys: [['Shift', tr('key.space')]] },
      ],
    },
    {
      title: tr('title.selection'),
      shortcuts: [
        { label: tr('label.cut'), keys: [['Ctrl', 'X']] },
        { label: tr('label.copy'), keys: [['Ctrl', 'C']] },
        { label: tr('label.paste'), keys: [['Ctrl', 'V']] },
        { label: tr('label.duplicate'), keys: [['Ctrl', 'D']] },
        { label: tr('label.rename'), keys: [['F2']] },
        { label: tr('label.delete'), keys: [['Delete']] },
        { label: tr('label.focus'), keys: [['F']] },
      ],
    },
    {
      title: tr('title.viewport'),
      shortcuts: [
        { label: tr('label.tools'), keys: [['1'], ['2'], ['3']] },
        { label: tr('label.axes'), keys: [['4']] },
        { label: tr('label.snap'), keys: [['Ctrl', tr('key.drag')]] },
        { label: tr('label.look'), keys: [[tr('key.right_button')]] },
        { label: tr('label.pan'), keys: [[tr('key.middle_button')]] },
        { label: tr('label.fly'), keys: [['W'], ['A'], ['S'], ['D']] },
        { label: tr('label.fly_height'), keys: [['Q'], ['E']] },
        { label: tr('label.fly_fast'), keys: [['Shift']] },
      ],
    },
    {
      title: tr('title.scene_tree'),
      shortcuts: [
        { label: tr('label.step'), keys: [['↑'], ['↓']] },
        { label: tr('label.extend'), keys: [['Shift', '↑'], ['Shift', '↓']] },
        { label: tr('label.fold'), keys: [['←'], ['→']] },
        { label: tr('label.search'), keys: [['Ctrl', 'F']] },
      ],
    },
    {
      title: tr('title.menus'),
      shortcuts: [
        { label: tr('label.guide'), keys: [['F1']] },
        { label: tr('label.open_menu'), keys: [['F10']] },
        { label: tr('label.first_letter'), keys: [[tr('key.letter')]] },
      ],
    },
  ];
}
