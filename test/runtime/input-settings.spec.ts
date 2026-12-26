import { Input } from 'omega-game-engine';
import { InputSettingsData } from 'src/runtime/input-settings';
import { ProjectSettingsData } from 'src/runtime/project-settings';

describe('InputSettingsData', () => {
  afterEach(() => ProjectSettingsData.apply(ProjectSettingsData.defaults()));

  it('gives the usual actions to a project that never set any', () => {
    const { input } = ProjectSettingsData.read({});
    expect(Object.keys(input.maps)).toEqual(['gameplay', 'ui']);
    expect(input.maps['gameplay'].actions.map((a) => a.name)).toContain('jump');
  });

  it('reads back what it saved', () => {
    const input = InputSettingsData.defaults();
    expect(InputSettingsData.read(JSON.parse(JSON.stringify(input)))).toEqual(input);
  });

  it('keeps a project left with no maps', () => {
    expect(InputSettingsData.read({ version: 1, maps: {} }).maps).toEqual({});
  });

  it('drops the bindings the engine cannot read', () => {
    const good = { device: 'keyboard', key: 'x' };
    const bindings = [good, { device: 'keyboard' }, { device: 'controller', button: 'nose' }, { device: 'controller', stick: 'leftStick' }, { device: 'mouse', button: 0, slot: 9 }];
    const read = InputSettingsData.read({ version: 1, maps: { play: { actions: [{ name: 'fire', type: 'button', bindings }] } } });
    expect(read.maps['play'].actions[0].bindings as unknown[]).toEqual([good]);
  });

  it('gives the engine the project\'s actions', () => {
    const settings = ProjectSettingsData.defaults();
    settings.input = InputSettingsData.read({ version: 1, maps: { drive: { actions: [] } } });
    ProjectSettingsData.apply(settings);
    expect(Object.keys(Input.getMapConfig().maps)).toEqual(['drive']);
  });
});
