import { SettingLimits, SettingValues, Triple } from './setting-values';

/** The camera new 2D scenes start with. */
export interface Camera2DSettings {
  /** Half the height it shows, in world units. */
  size: number;
  /** The plain colour behind the scene (sRGB, 0 to 1). */
  background: Triple;
}

/** What new 3D scenes start with. */
export interface Scene3DSettings {
  sky: boolean;
  sun: boolean;
  ambientLight: boolean;
  camera: boolean;
  /** Of that camera, in degrees. */
  fieldOfView: number;
  /** How far that camera sees (m). */
  farPlane: number;
}

export const CAMERA_2D_SIZE_LIMITS: SettingLimits = [0.01, 10000];

export const SCENE_3D_LIMITS = {
  fieldOfView: [10, 150],
  farPlane: [1, 100000],
} satisfies Partial<Record<keyof Scene3DSettings, SettingLimits>>;

/** Reading and defaults of what new scenes start with (pure). */
export class NewSceneSettings {
  static camera2D(): Camera2DSettings {
    return { size: 5, background: [0.19, 0.3, 0.47] };
  }

  static scene3D(): Scene3DSettings {
    return { sky: true, sun: true, ambientLight: false, camera: false, fieldOfView: 60, farPlane: 2000 };
  }

  static readCamera2D(data: unknown): Camera2DSettings {
    const d = SettingValues.record(data);
    const base = NewSceneSettings.camera2D();
    return {
      size: SettingValues.number(d['size'], base.size, CAMERA_2D_SIZE_LIMITS),
      background: SettingValues.triple(d['background'], base.background, [0, 1]),
    };
  }

  static readScene3D(data: unknown): Scene3DSettings {
    const d = SettingValues.record(data);
    const base = NewSceneSettings.scene3D();
    return {
      sky: SettingValues.flag(d['sky'], base.sky),
      sun: SettingValues.flag(d['sun'], base.sun),
      ambientLight: SettingValues.flag(d['ambientLight'], base.ambientLight),
      camera: SettingValues.flag(d['camera'], base.camera),
      fieldOfView: SettingValues.number(d['fieldOfView'], base.fieldOfView, SCENE_3D_LIMITS.fieldOfView),
      farPlane: SettingValues.number(d['farPlane'], base.farPlane, SCENE_3D_LIMITS.farPlane),
    };
  }
}
