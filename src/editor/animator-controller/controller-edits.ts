import {
  ANY_STATE,
  AnimatorCondition,
  AnimatorControllerData,
  AnimatorControllers,
  AnimatorParameterType,
  AnimatorState,
  AnimatorTransition,
} from 'omega-game-engine';
import { ClipNames } from '@editor/inspectors/animator-clips/clip-names';

/**
 * The changes the editor makes to an animator controller. Each returns a new controller and
 * leaves the one given as it was; renames and removals keep the transitions, conditions and
 * default state in step. Pure.
 */
export class ControllerEdits {
  /** Adds a state playing `clip`, named after it, at `position`. */
  static addState(c: AnimatorControllerData, clip: string, position: { x: number; y: number }): AnimatorControllerData {
    const next = AnimatorControllers.clone(c);
    const name = ClipNames.unique(clip || 'State', new Set([...next.states.map((s) => s.name), ANY_STATE]));
    next.states.push(AnimatorControllers.state(name, clip, position));
    if (!next.defaultState) next.defaultState = name;
    return next;
  }

  /** Renames a state (a taken or empty name is refused: the controller comes back unchanged). */
  static renameState(c: AnimatorControllerData, from: string, to: string): AnimatorControllerData {
    to = to.trim();
    if (!to || to === from || to === ANY_STATE || c.states.some((s) => s.name === to)) return c;
    const next = AnimatorControllers.clone(c);
    for (const s of next.states) if (s.name === from) s.name = to;
    for (const t of next.transitions) {
      if (t.from === from) t.from = to;
      if (t.to === from) t.to = to;
    }
    if (next.defaultState === from) next.defaultState = to;
    return next;
  }

  /** Removes a state and the transitions to and from it. */
  static removeState(c: AnimatorControllerData, name: string): AnimatorControllerData {
    const next = AnimatorControllers.clone(c);
    next.states = next.states.filter((s) => s.name !== name);
    next.transitions = next.transitions.filter((t) => t.from !== name && t.to !== name);
    if (next.defaultState === name) next.defaultState = next.states[0]?.name ?? '';
    return next;
  }

  /** Changes a state's clip, speed, loop or position. */
  static updateState(c: AnimatorControllerData, name: string, patch: Partial<Omit<AnimatorState, 'name'>>): AnimatorControllerData {
    const next = AnimatorControllers.clone(c);
    const state = next.states.find((s) => s.name === name);
    if (state) Object.assign(state, JSON.parse(JSON.stringify(patch)));
    return next;
  }

  /** Makes a state the one entered first. */
  static setDefault(c: AnimatorControllerData, name: string): AnimatorControllerData {
    if (!c.states.some((s) => s.name === name)) return c;
    return { ...AnimatorControllers.clone(c), defaultState: name };
  }

  /** Adds a parameter of a type, with a free name. */
  static addParameter(c: AnimatorControllerData, type: AnimatorParameterType, name: string = type): AnimatorControllerData {
    const next = AnimatorControllers.clone(c);
    const unique = ClipNames.unique(name.trim() || type, new Set(next.parameters.map((p) => p.name)));
    next.parameters.push({ name: unique, type, default: type === 'float' ? 0 : false });
    return next;
  }

  /** Renames a parameter, and the conditions that read it. */
  static renameParameter(c: AnimatorControllerData, from: string, to: string): AnimatorControllerData {
    to = to.trim();
    if (!to || to === from || c.parameters.some((p) => p.name === to)) return c;
    const next = AnimatorControllers.clone(c);
    for (const p of next.parameters) if (p.name === from) p.name = to;
    for (const t of next.transitions) for (const k of t.conditions) if (k.parameter === from) k.parameter = to;
    return next;
  }

  /** Removes a parameter and the conditions that read it. */
  static removeParameter(c: AnimatorControllerData, name: string): AnimatorControllerData {
    const next = AnimatorControllers.clone(c);
    next.parameters = next.parameters.filter((p) => p.name !== name);
    for (const t of next.transitions) t.conditions = t.conditions.filter((k) => k.parameter !== name);
    return next;
  }

  /** Changes a parameter's type: its default starts over, and its conditions take a mode of the new type. */
  static setParameterType(c: AnimatorControllerData, name: string, type: AnimatorParameterType): AnimatorControllerData {
    const next = AnimatorControllers.clone(c);
    const p = next.parameters.find((q) => q.name === name);
    if (!p || p.type === type) return c;
    p.type = type;
    p.default = type === 'float' ? 0 : false;
    const modes = AnimatorControllers.modesFor(type);
    for (const t of next.transitions) for (const k of t.conditions) if (k.parameter === name && !modes.includes(k.mode)) k.mode = modes[0];
    return next;
  }

  /** Sets the value a parameter starts with. */
  static setParameterDefault(c: AnimatorControllerData, name: string, value: number | boolean): AnimatorControllerData {
    const next = AnimatorControllers.clone(c);
    const p = next.parameters.find((q) => q.name === name);
    if (p && p.type !== 'trigger') p.default = p.type === 'float' ? Number(value) || 0 : Boolean(value);
    return next;
  }

  /** Adds a transition (from a state or ANY_STATE); the new one is the last. */
  static addTransition(c: AnimatorControllerData, from: string, to: string): AnimatorControllerData {
    if (from === to || !c.states.some((s) => s.name === to)) return c;
    if (from !== ANY_STATE && !c.states.some((s) => s.name === from)) return c;
    const next = AnimatorControllers.clone(c);
    const t = AnimatorControllers.transition(from, to);
    // Something to start from: the first parameter, or the end of the clip.
    const p = next.parameters[0];
    if (p) t.conditions.push(ControllerEdits.conditionFor(p.name, p.type));
    else t.exitTime = 1;
    next.transitions.push(t);
    return next;
  }

  /** Changes a transition's blend time or exit time. */
  static updateTransition(c: AnimatorControllerData, index: number, patch: Partial<Pick<AnimatorTransition, 'duration' | 'exitTime'>>): AnimatorControllerData {
    const next = AnimatorControllers.clone(c);
    const t = next.transitions[index];
    if (!t) return c;
    if (patch.duration !== undefined) t.duration = Math.max(0, Number(patch.duration) || 0);
    if (patch.exitTime !== undefined) t.exitTime = patch.exitTime === null ? null : Math.max(0, Number(patch.exitTime) || 0);
    return next;
  }

  static removeTransition(c: AnimatorControllerData, index: number): AnimatorControllerData {
    const next = AnimatorControllers.clone(c);
    next.transitions.splice(index, 1);
    return next;
  }

  /** Moves a transition one place earlier (-1) or later (1): the first that matches wins. */
  static moveTransition(c: AnimatorControllerData, index: number, by: -1 | 1): AnimatorControllerData {
    const to = index + by;
    if (!c.transitions[index] || !c.transitions[to]) return c;
    const next = AnimatorControllers.clone(c);
    [next.transitions[index], next.transitions[to]] = [next.transitions[to], next.transitions[index]];
    return next;
  }

  /** Adds a condition on the first parameter to a transition. */
  static addCondition(c: AnimatorControllerData, index: number): AnimatorControllerData {
    const p = c.parameters[0];
    if (!p || !c.transitions[index]) return c;
    const next = AnimatorControllers.clone(c);
    next.transitions[index].conditions.push(ControllerEdits.conditionFor(p.name, p.type));
    return next;
  }

  /** Changes a condition; a new parameter brings a mode of its type. */
  static updateCondition(c: AnimatorControllerData, index: number, at: number, patch: Partial<AnimatorCondition>): AnimatorControllerData {
    const next = AnimatorControllers.clone(c);
    const k = next.transitions[index]?.conditions[at];
    if (!k) return c;
    Object.assign(k, patch);
    const p = next.parameters.find((q) => q.name === k.parameter);
    if (p && !AnimatorControllers.modesFor(p.type).includes(k.mode)) k.mode = AnimatorControllers.modesFor(p.type)[0];
    k.value = p?.type === 'float' ? Number(k.value) || 0 : 0;
    return next;
  }

  static removeCondition(c: AnimatorControllerData, index: number, at: number): AnimatorControllerData {
    const next = AnimatorControllers.clone(c);
    next.transitions[index]?.conditions.splice(at, 1);
    return next;
  }

  /** A condition to start from for a parameter: above 0.1, true, or the trigger set. */
  static conditionFor(parameter: string, type: AnimatorParameterType): AnimatorCondition {
    return { parameter, mode: AnimatorControllers.modesFor(type)[0], value: type === 'float' ? 0.1 : 0 };
  }
}
