import { AnimationClip, Animator, SceneEntity } from 'omega-game-engine';
import { ClipReload } from 'src/editor/animation/clip-reload';

/** A door whose Animator starts in a state that puts it at x = 1. */
function door() {
  const entity = new SceneEntity('Door'), animator = new Animator();
  entity.addBehaviour(animator);
  animator.addClip(new AnimationClip('Closed', [], 1, [{ path: [], component: 'Transform', property: 'position', keys: [{ time: 0, value: [1, 0, 0], ease: 'linear' }] }], true));
  animator.controller = { parameters: [], states: [{ name: 'Closed', clip: 'Closed', speed: 1, loop: true, transitions: [] }], defaultState: 'Closed', anyState: [] } as unknown as Animator['controller'];
  return { animator, x: () => entity.transform.localPosition[0], move: (x: number) => entity.transform.setLocalPosition(x, 0, 0) };
}

describe('ClipReload', () => {
  it('leaves what the Animator moves where it was put by hand', async () => {
    const { animator, x, move } = door();
    move(5);
    await animator.reloadClips();
    expect(x()).withContext('the Animator by itself starts over').toBe(1);
    move(5);
    await ClipReload.of(animator);
    expect(x()).toBe(5);
    expect(animator.playOnStart).toBeTrue();
  });

  it('keeps playOnStart as it is when asked twice at once', async () => {
    const { animator, x, move } = door();
    move(5);
    await Promise.all([ClipReload.of(animator), ClipReload.of(animator)]);
    expect(animator.playOnStart).toBeTrue();
    animator.playOnStart = false;
    await ClipReload.of(animator);
    expect(animator.playOnStart).toBeFalse();
    expect(x()).toBe(5);
  });
});
