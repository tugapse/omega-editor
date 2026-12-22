import { ANY_STATE, AnimatorControllerData, AnimatorControllers } from 'omega-game-engine';
import { ControllerEdits } from 'src/editor/animator-controller/controller-edits';

describe('ControllerEdits', () => {
  /** Idle ↔ Walk on speed, any → Jump on a trigger. */
  function locomotion(): AnimatorControllerData {
    let c = AnimatorControllers.fromClips(['Idle', 'Walk', 'Jump']);
    c = ControllerEdits.addParameter(c, 'float', 'speed');
    c = ControllerEdits.addParameter(c, 'trigger', 'jump');
    c = ControllerEdits.addTransition(c, 'Idle', 'Walk');
    c = ControllerEdits.addTransition(c, 'Walk', 'Idle');
    c = ControllerEdits.updateCondition(c, 1, 0, { mode: 'less' });
    c = ControllerEdits.addTransition(c, ANY_STATE, 'Jump');
    return ControllerEdits.updateCondition(c, 2, 0, { parameter: 'jump' });
  }

  it('starts transitions with a condition on the first parameter, or at the end of the clip', () => {
    const c = locomotion();
    expect(c.transitions.map((t) => [t.from, t.to, t.conditions.map((k) => `${k.parameter} ${k.mode} ${k.value}`)])).toEqual([
      ['Idle', 'Walk', ['speed greater 0.1']],
      ['Walk', 'Idle', ['speed less 0.1']],
      [ANY_STATE, 'Jump', ['jump trigger 0']],
    ]);
    const bare = ControllerEdits.addTransition(AnimatorControllers.fromClips(['A', 'B']), 'A', 'B');
    expect(bare.transitions[0].exitTime).toBe(1);
    expect(ControllerEdits.addTransition(bare, 'A', 'A')).toBe(bare);
  });

  it('renames a state everywhere it is named, and refuses a taken name', () => {
    const c = locomotion();
    const next = ControllerEdits.renameState(c, 'Idle', 'Rest');
    expect(next.defaultState).toBe('Rest');
    expect(next.transitions.map((t) => `${t.from}>${t.to}`)).toEqual(['Rest>Walk', 'Walk>Rest', `${ANY_STATE}>Jump`]);
    expect(c.defaultState).toBe('Idle');
    expect(ControllerEdits.renameState(c, 'Idle', 'Walk')).toBe(c);
    expect(ControllerEdits.renameState(c, 'Idle', ' ')).toBe(c);
  });

  it('removes a state with its transitions, and picks another first state', () => {
    const next = ControllerEdits.removeState(locomotion(), 'Idle');
    expect(next.states.map((s) => s.name)).toEqual(['Walk', 'Jump']);
    expect(next.transitions.map((t) => t.to)).toEqual(['Jump']);
    expect(next.defaultState).toBe('Walk');
  });

  it('keeps conditions in step with their parameter', () => {
    const c = locomotion();
    const renamed = ControllerEdits.renameParameter(c, 'speed', 'pace');
    expect(renamed.transitions[0].conditions[0].parameter).toBe('pace');
    const typed = ControllerEdits.setParameterType(c, 'speed', 'bool');
    expect(typed.transitions.slice(0, 2).map((t) => t.conditions[0].mode)).toEqual(['true', 'true']);
    expect(typed.parameters[0].default).toBeFalse();
    const removed = ControllerEdits.removeParameter(c, 'jump');
    expect(removed.transitions[2].conditions).toEqual([]);
  });

  it('gives new states and parameters free names', () => {
    const c = ControllerEdits.addState(locomotion(), 'Walk', { x: 5, y: 6 });
    expect(c.states.at(-1)).toEqual(jasmine.objectContaining({ name: 'Walk 2', clip: 'Walk', position: { x: 5, y: 6 } }));
    expect(ControllerEdits.addParameter(c, 'float', 'speed').parameters.at(-1)!.name).toBe('speed 2');
  });

  it('orders transitions, the first that matches being taken', () => {
    const c = ControllerEdits.moveTransition(locomotion(), 2, -1);
    expect(c.transitions.map((t) => t.to)).toEqual(['Walk', 'Jump', 'Idle']);
    expect(ControllerEdits.moveTransition(c, 0, -1)).toBe(c);
  });
});
