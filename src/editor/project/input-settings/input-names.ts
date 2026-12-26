import { CanonicalButtonName } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.project.input_settings');

const KEYS: Record<string, string> = { ' ': 'key.space', space: 'key.space', escape: 'key.escape', enter: 'key.enter', shift: 'key.shift', control: 'key.control', alt: 'key.alt', tab: 'key.tab', backspace: 'key.backspace', delete: 'key.delete' };
const ARROWS: Record<string, string> = { arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→' };

/** What keys and controller buttons are called on screen. */
export class InputNames {
  static key(key: string): string {
    const lower = key.toLowerCase();
    if (!key) return tr('key.none');
    if (KEYS[lower]) return tr(KEYS[lower]);
    return ARROWS[lower] ?? (lower.length === 1 ? lower.toUpperCase() : lower[0].toUpperCase() + lower.slice(1));
  }

  static mouseButton(button: number): string {
    return tr(`mouse.button_${button}`);
  }

  /** By where the button is, with what is written on it in the usual controllers. */
  static controllerButton(button: CanonicalButtonName): string {
    return tr(`controller.${button.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)}`);
  }
}
