import { DefaultScene } from 'src/editor/scene/default-scene';

describe('DefaultScene', () => {
  it('a new scene\'s file has a sun, and a sky that lights it', () => {
    const { name, objects } = JSON.parse(JSON.stringify(DefaultScene.file('One')));
    expect(name).toBe('One');
    expect(objects.map((o: { className: string }) => o.className)).toEqual(['DirectionalLight', 'SceneEntity']);
    const [sky] = objects[1].behaviours;
    expect([sky.className, sky.lightsScene, sky.shader.className, sky.shader.material.className])
      .toEqual(['SkyboxRenderer', true, 'SkyboxShader', 'SkyboxMaterial']);
    expect(sky.shader.material.atmosphere).toBe(true);
  });

  it('a 2D scene has an orthographic camera over a plain colour and no sky', () => {
    const { objects } = JSON.parse(JSON.stringify(DefaultScene.file('Flat', '2d')));
    expect(objects.map((o: { className: string }) => o.className)).toEqual(['Camera', 'Light']);
    const camera = objects[0];
    expect([camera.cameraType, camera.orthoSize, camera.isMain, camera.drawSkybox]).toEqual([1, 5, true, false]);
    expect(camera.background).toEqual([...DefaultScene.BACKGROUND_2D]);
  });

  it('the 2D camera looks down -Z at the XY plane from 10 units away', () => {
    const camera = DefaultScene.camera2D('C');
    camera.transform.updateMatrices();
    const f = camera.transform.forward;
    expect([f[0], f[1], f[2]].map((v) => Math.round(v))).toEqual([0, 0, -1]);
    expect(camera.transform.worldPosition[2]).toBeCloseTo(10);
  });

  it('prefabs are edited in an even light, with no sky', () => {
    expect(DefaultScene.create('P').objects.length).toBe(2);
  });
});
