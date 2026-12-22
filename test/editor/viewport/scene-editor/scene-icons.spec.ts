import { vec3 } from 'gl-matrix';
import { Camera, Color, DirectionalLight, Light, SceneEntity } from 'omega-game-engine';
import { SceneIcons } from 'src/editor/viewport/scene-editor/scene-icons';

/**
 * @description Tests the scene icon detection logic, including entity type recognition,
 * point-in-icon collision detection, and frustum corner calculations.
 */
describe('scene icons', () => {
  /**
   * @description Verifies that only specific types of entities (Camera, Light, DirectionalLight)
   * are flagged as having a scene icon, while generic SceneEntity instances are not.
   */
  it('lights and cameras get an icon, other entities do not', () => {
    expect(SceneIcons.has(new Camera())).toBe(true);
    expect(SceneIcons.has(new Light('Ambient'))).toBe(true);
    expect(SceneIcons.has(new DirectionalLight('Sun'))).toBe(true);
    expect(SceneIcons.has(new SceneEntity('Box'))).toBe(false);
  });

  /**
   * @description Tests the SceneIcons.at function to ensure that a click point correctly identifies
   * the nearest icon based on proximity within the provided list of icons.
   * @param {Array<{entity: SceneEntity, x: number, y: number}>} icons - The list of icons to check against.
   * @param {number} x - The X coordinate of the click.
   * @param {number} y - The Y coordinate of the click.
   * @returns {SceneEntity | null} The entity corresponding to the nearest icon, or null if none is found.
   */
  it('a click picks the nearest icon within reach', () => {
    const a = new SceneEntity('A');
    const b = new SceneEntity('B');
    const icons = [{ entity: a, x: 100, y: 100 }, { entity: b, x: 110, y: 100 }];
    expect(SceneIcons.at(icons, 108, 101)).toBe(b);
    expect(SceneIcons.at(icons, 99, 99)).toBe(a);
    expect(SceneIcons.at(icons, 200, 200)).toBeNull();
  });

  /**
   * @description Tests the SceneIcons.frustumCorners function to ensure that the calculated corners
   * are correctly positioned relative to the camera's view and field of view.
   * @param {Camera} camera - The camera object used to calculate the frustum.
   * @param {number} aspect - The aspect ratio of the viewport.
   * @param {number} distance - The distance to calculate the corners at.
   * @returns {vec3[]} An array of vectors representing the corners of the frustum.
   */
  it('frustum corners sit in front of the camera, as wide as its field of view', () => {
    const camera = new Camera();
    camera.fieldOfView = 90;
    camera.transform.setLocalPosition(0, 0, 0);
    const corners = SceneIcons.frustumCorners(camera, 2, 10);
    const f = camera.transform.forward;
    const center = corners.reduce((acc, c) => vec3.add(acc, acc, c), vec3.create());
    vec3.scale(center, center, 0.25);
    expect(vec3.distance(center, vec3.scale(vec3.create(), f, 10))).toBeLessThan(1e-4);
    // fov 90: half height = distance; aspect 2: width twice the height.
    expect(vec3.distance(corners[0], corners[1])).toBeCloseTo(40, 4);
    expect(vec3.distance(corners[1], corners[2])).toBeCloseTo(20, 4);
  });
});

describe('SceneIcons.lightColor', () => {
  /**
   * @description Tests the SceneIcons.lightColor function to verify that the color conversion
   * correctly maintains hue while adjusting brightness based on the input color components.
   * @param {Light} light - The light object whose color is to be converted.
   * @returns {string} The resulting color string in 'rgb(r, g, b)' format.
   */
  it('keeps the hue at full brightness', () => {
    const light = new Light('Ambient');
    light.color = new Color(0.1, 0.05, 0.0, 1);
    expect(SceneIcons.lightColor(light)).toBe('rgb(255, 128, 0)');
    light.color = new Color(0, 0, 0, 1);
    expect(SceneIcons.lightColor(light)).toBe('rgb(255, 255, 255)');
  });
});