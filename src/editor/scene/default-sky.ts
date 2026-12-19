import { JsonSerializedData, SceneEntity, SkyboxMaterial } from 'omega-game-engine';

/** The sky new scenes have, as saved: making the renderer itself takes a WebGL context, which the home page has not. */
export class DefaultSky {
  static entity(name: string): JsonSerializedData {
    const sky = new SkyboxMaterial();
    sky.atmosphere = true;
    const material = sky.toJsonObject();
    return {
      ...SceneEntity.instanciate(name).toJsonObject(),
      behaviours: [{ className: 'SkyboxRenderer', active: true, lightsScene: true, shader: { className: 'SkyboxShader', material } }],
    };
  }
}
