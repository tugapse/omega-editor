import {
  AxisBinding, ButtonBinding, CanonicalAxisName, CanonicalButtonName, createDefaultCalibrationConfig, createDefaultInputMap,
  InputActionDefinition, InputMapConfig, parseInputMapConfig, Vector2Binding,
} from 'omega-game-engine';

export type InputActionType = InputActionDefinition['type'];
export type InputBinding = ButtonBinding | AxisBinding | Vector2Binding;

/** The players the engine tells apart. */
export const INPUT_PLAYERS = 4;
export const CONTROLLER_BUTTONS: readonly CanonicalButtonName[] = [
  'south', 'east', 'west', 'north', 'dpadUp', 'dpadDown', 'dpadLeft', 'dpadRight', 'shoulderL', 'shoulderR', 'triggerL', 'triggerR', 'stickL', 'stickR', 'start', 'select', 'home', 'capture',
];
export const CONTROLLER_AXES: readonly CanonicalAxisName[] = ['leftStickX', 'leftStickY', 'rightStickX', 'rightStickY'];
export const CONTROLLER_STICKS = ['leftStick', 'rightStick'] as const;
export const MOUSE_AXES = ['moveX', 'moveY', 'wheelX', 'wheelY'] as const;
/** Left, middle, right, back and forward. */
export const MOUSE_BUTTONS = [0, 1, 2, 3, 4] as const;

/** The project's input: its action maps, and how controllers are held. */
export class InputSettingsData {
  static defaults(): InputMapConfig {
    return { ...createDefaultInputMap(), calibration: createDefaultCalibrationConfig() };
  }

  /** From saved data: the usual actions for a project that never set any, and without bindings the engine cannot read. */
  static read(data: unknown): InputMapConfig {
    if (!data || typeof data !== 'object') return InputSettingsData.defaults();
    const config = parseInputMapConfig(data as Record<string, unknown>);
    config.keyboardSlot = Math.min(config.keyboardSlot ?? 0, INPUT_PLAYERS - 1);
    config.calibration ??= createDefaultCalibrationConfig();
    for (const map of Object.values(config.maps))
      map.actions = map.actions.map((action) => ({ ...action, bindings: (action.bindings as InputBinding[]).filter((b) => InputSettingsData.fits(action.type, b)) }) as InputActionDefinition);
    return config;
  }

  /** Whether a binding is one the engine reads for a kind of action. */
  static fits(type: InputActionType, binding: InputBinding): boolean {
    const b = binding as unknown as Record<string, unknown>, among = (list: readonly unknown[], value: unknown) => list.includes(value);
    const keys = (...names: string[]) => names.every((name) => typeof b[name] === 'string');
    const buttons = (...names: string[]) => names.some((n) => b[n] !== undefined) && names.every((n) => b[n] === undefined || among(CONTROLLER_BUTTONS, b[n]));
    if (b['slot'] !== undefined && !(Number.isInteger(b['slot']) && (b['slot'] as number) >= 0 && (b['slot'] as number) < INPUT_PLAYERS)) return false;
    switch (`${type} ${b['device']}`) {
      case 'button keyboard': return keys('key');
      case 'button mouse': return among(MOUSE_BUTTONS, b['button']);
      case 'button controller': return among(CONTROLLER_BUTTONS, b['button']);
      case 'axis keyboard': return keys('negative', 'positive');
      case 'axis mouse': return among(MOUSE_AXES, b['axis']);
      case 'axis controller': return among(CONTROLLER_AXES, b['axis']) || (b['axis'] === undefined && buttons('negativeButton', 'positiveButton'));
      case 'vector2 keyboard': return keys('up', 'down', 'left', 'right');
      case 'vector2 mouse': return b['delta'] === true;
      case 'vector2 controller': return among(CONTROLLER_STICKS, b['stick']) || b['dpad'] === true;
      default: return false;
    }
  }
}
