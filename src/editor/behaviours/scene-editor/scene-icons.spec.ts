import { vec3 } from 'gl-matrix';
import { Camera, Color, DirectionalLight, Light, SceneEntity } from 'omega-game-engine';
import { frustumCorners, hasSceneIcon, iconAt, lightColor } from './scene-icons';

describe('scene icons', () => {
  it('lights and cameras get an icon, other entities do not', () => {
    expect(hasSceneIcon(new Camera())).toBe(true);
    expect(hasSceneIcon(new Light('Ambient'))).toBe(true);
    expect(hasSceneIcon(new DirectionalLight('Sun'))).toBe(true);
    expect(hasSceneIcon(new SceneEntity('Box'))).toBe(false);
  });

  it('a click picks the nearest icon within reach', () => {
    const a = new SceneEntity('A');
    const b = new SceneEntity('B');
    const icons = [{ entity: a, x: 100, y: 100 }, { entity: b, x: 110, y: 100 }];
    expect(iconAt(icons, 108, 101)).toBe(b);
    expect(iconAt(icons, 99, 99)).toBe(a);
    expect(iconAt(icons, 200, 200)).toBeNull();
  });

  it('frustum corners sit in front of the camera, as wide as its field of view', () => {
    const camera = new Camera();
    camera.fieldOfView = 90;
    camera.transform.setLocalPosition(0, 0, 0);
    const corners = frustumCorners(camera, 2, 10);
    const f = camera.transform.forward;
    const center = corners.reduce((acc, c) => vec3.add(acc, acc, c), vec3.create());
    vec3.scale(center, center, 0.25);
    expect(vec3.distance(center, vec3.scale(vec3.create(), f, 10))).toBeLessThan(1e-4);
    // fov 90: half height = distance; aspect 2: width twice the height.
    expect(vec3.distance(corners[0], corners[1])).toBeCloseTo(40, 4);
    expect(vec3.distance(corners[1], corners[2])).toBeCloseTo(20, 4);
  });
});

describe('lightColor', () => {
  it('keeps the hue at full brightness', () => {
    const light = new Light('Ambient');
    light.color = new Color(0.1, 0.05, 0.0, 1);
    expect(lightColor(light)).toBe('rgb(255, 128, 0)');
    light.color = new Color(0, 0, 0, 1);
    expect(lightColor(light)).toBe('rgb(255, 255, 255)');
  });
});
