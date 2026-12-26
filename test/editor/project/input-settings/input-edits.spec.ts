import { BINDING_CHOICES, InputEdits } from 'src/editor/project/input-settings/input-edits';
import { InputActionType, InputSettingsData } from 'src/runtime/input-settings';

describe('InputEdits', () => {
  const config = InputSettingsData.defaults();
  const jump = config.maps['gameplay'].actions.findIndex((a) => a.name === 'jump');

  it('renames a map in its place, and not to another\'s name', () => {
    expect(Object.keys(InputEdits.renameMap(config, 'gameplay', ' walk/run ').maps)).toEqual(['walk run', 'ui']);
    expect(InputEdits.renameMap(config, 'gameplay', 'ui')).toBe(config);
    expect(InputEdits.renameMap(config, 'gameplay', ' ')).toBe(config);
  });

  it('adds maps and actions with names of their own', () => {
    expect(Object.keys(InputEdits.addMap(config, 'ui').maps)).toEqual(['gameplay', 'ui', 'ui2']);
    const next = InputEdits.addAction(config, 'gameplay', 'jump', 'axis');
    expect(next.maps['gameplay'].actions.at(-1)).toEqual({ name: 'jump2', type: 'axis', bindings: [] });
    expect(InputEdits.renameAction(config, 'gameplay', jump, 'move')).toBe(config);
  });

  it('adds a binding once, changes and removes it, and leaves the config given alone', () => {
    const before = JSON.stringify(config), count = config.maps['gameplay'].actions[jump].bindings.length;
    const bindings = (c: typeof config) => c.maps['gameplay'].actions[jump].bindings as unknown[];
    const once = InputEdits.addBinding(config, 'gameplay', jump, { device: 'keyboard', key: 'k' });
    expect(bindings(InputEdits.addBinding(once, 'gameplay', jump, { key: 'k', device: 'keyboard' })).length).toBe(count + 1);
    expect(bindings(InputEdits.setBinding(once, 'gameplay', jump, count, { device: 'keyboard', key: 'l' })).at(-1)).toEqual({ device: 'keyboard', key: 'l' });
    expect(bindings(InputEdits.removeBinding(once, 'gameplay', jump, count))).toEqual(bindings(config));
    expect(JSON.stringify(config)).toBe(before);
  });

  it('starts every kind of binding as one the engine reads', () => {
    for (const [type, choices] of Object.entries(BINDING_CHOICES))
      for (const choice of choices) expect(InputSettingsData.fits(type as InputActionType, InputEdits.fresh(type as InputActionType, choice))).withContext(`${type} ${choice}`).toBe(true);
  });
});
