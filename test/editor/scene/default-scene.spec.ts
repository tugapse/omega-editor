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

  it('prefabs are edited in an even light, with no sky', () => {
    expect(DefaultScene.create('P').objects.length).toBe(2);
  });
});
