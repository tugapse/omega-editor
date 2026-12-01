import { Camera, SceneEntity } from 'omega-game-engine';
import { fitAspect, gameViewCamera, makeMainCamera } from './game-view';

function cam(name: string, isMain = false): Camera {
  const c = new Camera();
  c.name = name;
  c.isMain = isMain;
  return c;
}

describe('game view', () => {
  const editor = cam('Editor');

  it('uses the scene main camera', () => {
    const a = cam('A');
    const b = cam('B', true);
    expect(gameViewCamera([a, b], editor, editor, false)).toBe(b);
  });

  it('is null when the scene has no camera', () => {
    expect(gameViewCamera([new SceneEntity('Box')], editor, editor, false)).toBeNull();
  });

  it('keeps a camera the game switched to while playing', () => {
    const a = cam('A', true);
    const b = cam('B');
    expect(gameViewCamera([a, b], b, editor, true)).toBe(b);
    expect(gameViewCamera([a, b], b, editor, false)).toBe(a);
  });

  it('drops a current camera that left the scene', () => {
    const a = cam('A');
    const gone = cam('Gone');
    expect(gameViewCamera([a], gone, editor, true)).toBe(a);
  });

  it('makeMainCamera leaves one main camera', () => {
    const a = cam('A', true);
    const b = cam('B');
    makeMainCamera([a, b, new SceneEntity('Box')], b);
    expect(a.isMain).toBe(false);
    expect(b.isMain).toBe(true);
  });
});

describe('fitAspect', () => {
  it('fills the area for Free', () => {
    expect(fitAspect(800, 600, 0)).toEqual({ width: 800, height: 600 });
  });
  it('bars on the sides when the area is wider', () => {
    expect(fitAspect(1000, 450, 16 / 9)).toEqual({ width: 800, height: 450 });
  });
  it('bars above and below when the area is taller', () => {
    expect(fitAspect(800, 800, 16 / 9)).toEqual({ width: 800, height: 450 });
  });
  it('portrait in a landscape area', () => {
    expect(fitAspect(1600, 900, 9 / 16)).toEqual({ width: 506, height: 900 });
  });
});
