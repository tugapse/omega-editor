import { Camera, SceneEntity } from 'omega-game-engine';
import { GameView } from 'src/editor/viewport/camera/game-view';

/**
 * Creates a new Camera instance with a specified name and optional main flag.
 * @param {string} name - The name to assign to the camera.
 * @param {boolean} [isMain=false] - Whether this camera should be considered the primary camera.
 * @returns {Camera} A newly configured Camera object.
 */
function cam(name: string, isMain = false): Camera {
  const c = new Camera();
  c.name = name;
  c.isMain = isMain;
  return c;
}

/**
 * @description Tests the functionality of the game view logic, including camera selection and aspect fitting.
 */
describe('game view', () => {
  const editor = cam('Editor');

  it('uses the scene main camera', () => {
    const a = cam('A');
    const b = cam('B', true);
    expect(GameView.camera([a, b], editor, editor, false)).toBe(b);
  });

  it('is null when the scene has no camera', () => {
    expect(GameView.camera([new SceneEntity('Box')], editor, editor, false)).toBeNull();
  });

  it('keeps a camera the game switched to while playing', () => {
    const a = cam('A', true);
    const b = cam('B');
    expect(GameView.camera([a, b], b, editor, true)).toBe(b);
    expect(GameView.camera([a, b], b, editor, false)).toBe(a);
  });

  it('drops a current camera that left the scene', () => {
    const a = cam('A');
    const gone = cam('Gone');
    expect(GameView.camera([a], gone, editor, true)).toBe(a);
  });

  it('GameView.makeMainCamera leaves one main camera', () => {
    const a = cam('A', true);
    const b = cam('B');
    GameView.makeMainCamera([a, b, new SceneEntity('Box')], b);
    expect(a.isMain).toBe(false);
    expect(b.isMain).toBe(true);
  });
});

/**
 * @description Tests the aspect fitting utility function.
 */
describe('GameView.fitAspect', () => {
  it('fills the area for Free', () => {
    expect(GameView.fitAspect(800, 600, 0)).toEqual({ width: 800, height: 600 });
  });
  it('bars on the sides when the area is wider', () => {
    expect(GameView.fitAspect(1000, 450, 16 / 9)).toEqual({ width: 800, height: 450 });
  });
  it('bars above and below when the area is taller', () => {
    expect(GameView.fitAspect(800, 800, 16 / 9)).toEqual({ width: 800, height: 450 });
  });
  it('portrait in a landscape area', () => {
    expect(GameView.fitAspect(1600, 900, 9 / 16)).toEqual({ width: 506, height: 900 });
  });
});