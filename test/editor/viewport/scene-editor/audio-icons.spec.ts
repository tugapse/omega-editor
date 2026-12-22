import { AudioEmitterBehaviour, AudioListenerBehaviour, SceneEntity } from 'omega-game-engine';
import { AudioIcons } from 'src/editor/viewport/scene-editor/audio-icons';

describe('audio icons', () => {
  const entityWith = (fields: Partial<AudioEmitterBehaviour>) => {
    const entity = new SceneEntity('Speaker');
    entity.transform.setLocalPosition(5, 0, 0);
    entity.addBehaviour(Object.assign(new AudioEmitterBehaviour(), fields));
    return entity;
  };

  it('emitters and listeners have one, other entities do not', () => {
    const ears = new SceneEntity('Ears');
    expect(AudioIcons.has(ears)).toBeFalse();
    ears.addBehaviour(new AudioListenerBehaviour());
    expect(AudioIcons.has(ears)).toBeTrue();
    expect(AudioIcons.has(entityWith({}))).toBeTrue();
  });

  it('shows the two distances around the emitter, in metres', () => {
    const lines = AudioIcons.reach(entityWith({ minDistance: 2, maxDistance: 10 }));
    expect(lines.length).toBe(6);
    const radius = (i: number) => Math.hypot(lines[i].points[7][0] - 5, lines[i].points[7][1], lines[i].points[7][2]);
    expect(radius(0)).toBeCloseTo(2);
    expect(radius(5)).toBeCloseTo(10);
    expect(lines[5].faint).toBeTrue();
  });

  it('a sound heard everywhere has no reach, a cone adds lines', () => {
    expect(AudioIcons.reach(entityWith({ spatial: 0 }))).toEqual([]);
    expect(AudioIcons.reach(entityWith({ rolloff: 'none' }))).toEqual([]);
    expect(AudioIcons.reach(entityWith({ cone: true })).length).toBeGreaterThan(6);
  });
});
