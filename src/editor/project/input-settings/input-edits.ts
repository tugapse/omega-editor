import { InputActionDefinition, InputActionMapConfig, InputMapConfig } from 'omega-game-engine';
import { InputActionType, InputBinding } from 'src/runtime/input-settings';

/** Changes to a project's input. Pure: each returns the config as it becomes. */
export class InputEdits {
  /** A name scripts can use: `map/action` is how they say which map, so no slashes. */
  static name(text: string): string {
    return text.replace(/\//g, ' ').trim();
  }

  /** The name, or with a number when it is taken. */
  static free(name: string, taken: readonly string[]): string {
    if (!taken.includes(name)) return name;
    let n = 2;
    while (taken.includes(`${name}${n}`)) n++;
    return `${name}${n}`;
  }

  // ---- Maps

  static addMap(config: InputMapConfig, name: string): InputMapConfig {
    return { ...config, maps: { ...config.maps, [InputEdits.free(name, Object.keys(config.maps))]: { enabled: false, actions: [] } } };
  }

  /** The same config when the name is empty or another map's. */
  static renameMap(config: InputMapConfig, name: string, to: string): InputMapConfig {
    const next = InputEdits.name(to);
    if (!next || next in config.maps) return config;
    return { ...config, maps: Object.fromEntries(Object.entries(config.maps).map(([n, map]) => [n === name ? next : n, map])) };
  }

  static removeMap(config: InputMapConfig, name: string): InputMapConfig {
    return { ...config, maps: Object.fromEntries(Object.entries(config.maps).filter(([n]) => n !== name)) };
  }

  static setEnabled(config: InputMapConfig, name: string, enabled: boolean): InputMapConfig {
    return InputEdits.inMap(config, name, (map) => ({ ...map, enabled }));
  }

  // ---- Actions

  static addAction(config: InputMapConfig, map: string, name: string, type: InputActionType): InputMapConfig {
    return InputEdits.inMap(config, map, (m) => {
      const action = { name: InputEdits.free(name, m.actions.map((a) => a.name)), type, bindings: [] } as InputActionDefinition;
      return { ...m, actions: [...m.actions, action] };
    });
  }

  /** The same config when the name is empty or another action's of the map. */
  static renameAction(config: InputMapConfig, map: string, index: number, to: string): InputMapConfig {
    const name = InputEdits.name(to);
    if (!name || config.maps[map]?.actions.some((a) => a.name === name)) return config;
    return InputEdits.inAction(config, map, index, (action) => ({ ...action, name }));
  }

  static removeAction(config: InputMapConfig, map: string, index: number): InputMapConfig {
    return InputEdits.inMap(config, map, (m) => ({ ...m, actions: m.actions.filter((_, i) => i !== index) }));
  }

  // ---- Bindings

  static addBinding(config: InputMapConfig, map: string, index: number, binding: InputBinding): InputMapConfig {
    return InputEdits.inBindings(config, map, index, (all) => (all.some((b) => InputEdits.same(b, binding)) ? all : [...all, binding]));
  }

  static setBinding(config: InputMapConfig, map: string, index: number, at: number, binding: InputBinding): InputMapConfig {
    return InputEdits.inBindings(config, map, index, (all) => all.map((b, i) => (i === at ? binding : b)));
  }

  static removeBinding(config: InputMapConfig, map: string, index: number, at: number): InputMapConfig {
    return InputEdits.inBindings(config, map, index, (all) => all.filter((_, i) => i !== at));
  }

  /** What a new binding of a kind of action starts as, for each choice of `BINDING_CHOICES`. */
  static fresh(type: InputActionType, choice: string): InputBinding {
    switch (`${type} ${choice}`) {
      case 'button mouse': return { device: 'mouse', button: 0 };
      case 'button controller': return { device: 'controller', button: 'south' };
      case 'axis keys': return { device: 'keyboard', negative: 'a', positive: 'd' };
      case 'axis stick': return { device: 'controller', axis: 'leftStickX' };
      case 'axis buttons': return { device: 'controller', negativeButton: 'triggerL', positiveButton: 'triggerR' };
      case 'axis mouse': return { device: 'mouse', axis: 'wheelY', sensitivity: 0.01 };
      case 'vector2 keys': return { device: 'keyboard', up: 'w', down: 's', left: 'a', right: 'd' };
      case 'vector2 stick': return { device: 'controller', stick: 'leftStick' };
      case 'vector2 dpad': return { device: 'controller', dpad: true };
      case 'vector2 mouse': return { device: 'mouse', delta: true, sensitivity: 0.01 };
      default: return { device: 'keyboard', key: '' };
    }
  }

  // ---- Inside

  private static same(a: InputBinding, b: InputBinding): boolean {
    const text = (x: InputBinding) => JSON.stringify(Object.entries(x).filter(([, v]) => v !== undefined).sort(([p], [q]) => (p < q ? -1 : 1)));
    return text(a) === text(b);
  }

  private static inMap(config: InputMapConfig, name: string, change: (map: InputActionMapConfig) => InputActionMapConfig): InputMapConfig {
    const map = config.maps[name];
    return map ? { ...config, maps: { ...config.maps, [name]: change(map) } } : config;
  }

  private static inAction(config: InputMapConfig, map: string, index: number, change: (action: InputActionDefinition) => InputActionDefinition): InputMapConfig {
    return InputEdits.inMap(config, map, (m) => ({ ...m, actions: m.actions.map((a, i) => (i === index ? change(a) : a)) }));
  }

  private static inBindings(config: InputMapConfig, map: string, index: number, change: (bindings: InputBinding[]) => InputBinding[]): InputMapConfig {
    return InputEdits.inAction(config, map, index, (action) => ({ ...action, bindings: change(action.bindings as InputBinding[]) }) as InputActionDefinition);
  }
}

/** The kinds of binding each kind of action can add from the list (a button's key is pressed instead). */
export const BINDING_CHOICES: Record<InputActionType, readonly string[]> = {
  button: ['controller', 'mouse'],
  axis: ['keys', 'stick', 'buttons', 'mouse'],
  vector2: ['keys', 'stick', 'dpad', 'mouse'],
};
