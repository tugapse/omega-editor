import { JsonSerializedData, SceneEntity, SkyboxMaterial } from 'omega-game-engine';

/** The sky new scenes have, as saved: making the renderer itself takes a WebGL context, which the home page has not. */
export class DefaultSky {
  static entity(name: string): JsonSerializedData {
    const air = new SkyboxMaterial();
    air.atmosphere = true;
    const material = air.toJsonObject();
    // They show when their time comes: the stars at night, and the moon once a day cycle takes it up.
    const sky = { sun: { useSun: true }, moon: { useMoon: true }, stars: { useStars: true }, clouds: { volumetric: true } };
    return {
      ...SceneEntity.instanciate(name).toJsonObject(),
      behaviours: [{ className: 'SkyboxRenderer', active: true, lightsScene: true, shader: { className: 'SkyboxShader', material }, sky }],
    };
  }
}
